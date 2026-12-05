-- About me section: photos of you, managed under "About photos" in the CMS.
CREATE TABLE IF NOT EXISTS photos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  image TEXT NOT NULL,
  thumb TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

INSERT INTO photos (image, thumb, caption, sort_order) VALUES
  ('/media/site/banner-image.webp', '/media/site/banner-image.webp', 'Hey, that’s me!', 1);

INSERT OR IGNORE INTO settings (key, value) VALUES
  ('about_heading', 'Designer, editor, developer and marketer.'),
  ('about_text', 'I’m Manoj, a creative who loves turning ideas into scroll-stopping visuals, smooth edits and clean, fast websites.

Today I also help brands get seen: planning content, designing ad creatives and tracking what works, so every post pulls its weight.');

-- "Digital Marketer" in What I Do and Skills & Tools.
INSERT INTO services (title, description, icon, color, sort_order) VALUES
  ('Digital Marketing', 'Get your brand in front of the right people. I plan social media content, design ad creatives, run campaigns and track results with Meta Pixel and analytics, so every post works harder for you.', 'megaphone', 'violet', 4);

INSERT INTO skills (title, tools, icon, color, sort_order) VALUES
  ('Digital Marketer', 'Meta Ads Manager, Meta Pixel, Google Analytics, SEO, Canva', '/media/site/digital-marketing.webp', 'sky', 4);

-- No longer listed under Trusted By.
DELETE FROM clients WHERE name = 'Baap Store Tamil';
