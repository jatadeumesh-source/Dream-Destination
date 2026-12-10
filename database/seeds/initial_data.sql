USE dream_destination;

INSERT INTO states (state_name, state_slug)
VALUES
('Goa', 'goa'),
('Himachal Pradesh', 'himachal-pradesh'),
('Rajasthan', 'rajasthan'),
('Kerala', 'kerala'),
('Maharashtra', 'maharashtra');

INSERT INTO destinations
(state_id, name, slug, description, short_description,
 best_season, average_budget, featured, status)
VALUES
(1, 'Goa', 'goa',
'Explore beautiful beaches in Goa.',
'Beautiful beaches and coastal views.',
'November to February', 12000, TRUE, 'active'),

(2, 'Manali', 'manali',
'Explore mountains and valleys in Manali.',
'Beautiful mountain destination.',
'October to June', 15000, TRUE, 'active'),

(3, 'Jaipur', 'jaipur',
'Explore forts and palaces in Jaipur.',
'Historic forts and colourful markets.',
'October to March', 10000, TRUE, 'active'),

(4, 'Munnar', 'munnar',
'Enjoy green hills and tea gardens.',
'Peaceful hills and tea gardens.',
'September to March', 14000, TRUE, 'active');