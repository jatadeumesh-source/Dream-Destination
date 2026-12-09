import db from "../config/database.js";

async function transaction(database, operation) {
  const connection = await database.getConnection();
  try {
    await connection.beginTransaction();
    const result = await operation(connection);
    await connection.commit();
    return result;
  } catch (error) {
    try { await connection.rollback(); } catch { /* Keep the original database error. */ }
    throw error;
  } finally {
    connection.release();
  }
}

export function createAiModel(database = db) {
  return {
    async getPlanningContext(destination) {
      const [destinations] = await database.execute(
        `SELECT d.id, d.name, d.slug, d.short_description, d.best_season, d.average_budget,
                s.state_name
         FROM destinations d JOIN states s ON s.id = d.state_id
         WHERE d.status = 'active' AND (LOWER(d.name) = LOWER(?) OR d.slug = LOWER(?))
         LIMIT 1`,
        [destination, destination]
      );
      if (!destinations.length) return { destination: null, attractions: [] };
      const destinationRow = destinations[0];
      const [attractions] = await database.execute(
        `SELECT id, name, description, entry_fee, opening_time, closing_time, latitude, longitude
         FROM attractions WHERE destination_id = ? AND status = 'active'
         ORDER BY name ASC, id ASC LIMIT 30`,
        [destinationRow.id]
      );
      return { destination: destinationRow, attractions };
    },

    async saveConversationTurn({ userId, conversationId = null, type, title, userMessage, assistantMessage, userExtraData = null, assistantExtraData = null, usage = null }) {
      return transaction(database, async (connection) => {
        let id = conversationId;
        if (id) {
          const [owned] = await connection.execute(
            "SELECT id FROM ai_conversations WHERE id = ? AND user_id = ? AND conversation_type = ? FOR UPDATE",
            [id, userId, type]
          );
          if (!owned.length) return { status: "not_found" };
          await connection.execute("UPDATE ai_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?", [id, userId]);
        } else {
          const [created] = await connection.execute(
            "INSERT INTO ai_conversations (user_id, title, conversation_type) VALUES (?, ?, ?)",
            [userId, title.slice(0, 200), type]
          );
          id = created.insertId;
        }
        await connection.execute(
          "INSERT INTO ai_messages (conversation_id, sender, message, extra_data) VALUES (?, 'user', ?, ?)",
          [id, userMessage, userExtraData === null ? null : JSON.stringify(userExtraData)]
        );
        const [assistantResult] = await connection.execute(
          "INSERT INTO ai_messages (conversation_id, sender, message, extra_data) VALUES (?, 'assistant', ?, ?)",
          [id, assistantMessage, assistantExtraData === null ? null : JSON.stringify(assistantExtraData)]
        );
        if (usage && (usage.inputTokens !== null || usage.outputTokens !== null)) {
          await connection.execute(
            `INSERT INTO ai_usage_logs (user_id, feature_name, model_name, input_tokens, output_tokens, estimated_cost)
             VALUES (?, ?, ?, ?, ?, NULL)`,
            [userId, type, usage.model, usage.inputTokens, usage.outputTokens]
          );
        }
        const [messageRows] = await connection.execute(
          "SELECT id, created_at FROM ai_messages WHERE id = ? AND conversation_id = ? LIMIT 1",
          [assistantResult.insertId, id]
        );
        return { status: "saved", conversationId: id, assistantMessage: messageRows[0] || null };
      });
    },

    async listConversations(userId) {
      const [rows] = await database.execute(
        `SELECT id, title, conversation_type, created_at, updated_at
         FROM ai_conversations WHERE user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 100`,
        [userId]
      );
      return rows;
    },

    async getConversationMessages(userId, conversationId, type, limit = 100) {
      const [conversations] = type
        ? await database.execute(
            "SELECT id FROM ai_conversations WHERE id = ? AND user_id = ? AND conversation_type = ? LIMIT 1",
            [conversationId, userId, type]
          )
        : await database.execute(
            "SELECT id FROM ai_conversations WHERE id = ? AND user_id = ? LIMIT 1",
            [conversationId, userId]
          );
      if (!conversations.length) return null;
      const [rows] = await database.execute(
        `SELECT id, sender, message, extra_data, created_at FROM ai_messages
         WHERE conversation_id = ? ORDER BY id DESC LIMIT ?`,
        [conversationId, limit]
      );
      return rows.reverse()
        .filter((row) => row.sender === "user" || row.sender === "assistant")
        .map((row) => ({ id: row.id, sender: row.sender === "assistant" ? "ai" : "user", text: row.message, time: row.created_at }));
    },

    async getAssistantHistory(userId, conversationId, limit = 12) {
      const [conversations] = await database.execute(
        "SELECT id FROM ai_conversations WHERE id = ? AND user_id = ? AND conversation_type = 'travel_assistant' LIMIT 1",
        [conversationId, userId]
      );
      if (!conversations.length) return null;
      const [rows] = await database.execute(
        `SELECT m.sender, m.message FROM ai_messages m
         JOIN ai_conversations c ON c.id = m.conversation_id
         WHERE c.id = ? AND c.user_id = ? AND c.conversation_type = 'travel_assistant'
         ORDER BY m.id DESC LIMIT ?`,
        [conversationId, userId, limit]
      );
      return rows.reverse();
    },

    async deleteConversation(userId, conversationId) {
      return transaction(database, async (connection) => {
        const [rows] = await connection.execute(
          "SELECT id FROM ai_conversations WHERE id = ? AND user_id = ? FOR UPDATE",
          [conversationId, userId]
        );
        if (!rows.length) return false;
        await connection.execute("DELETE FROM ai_messages WHERE conversation_id = ?", [conversationId]);
        await connection.execute("DELETE FROM ai_conversations WHERE id = ? AND user_id = ?", [conversationId, userId]);
        return true;
      });
    },
  };
}

const aiModel = createAiModel();
export default aiModel;
