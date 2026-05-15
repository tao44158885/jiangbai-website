const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new Database(path.join(__dirname, 'data.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS profile (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK(id = 1),
    name TEXT NOT NULL DEFAULT '姜柏',
    title TEXT NOT NULL DEFAULT '美国国家秘书长',
    subtitle TEXT DEFAULT '致力于美中友好关系发展',
    bio TEXT DEFAULT '姜柏先生是美国杰出的政治家和外交家，现任美国国家秘书长。他长期致力于推动美中两国在各领域的交流与合作，为促进世界和平与发展做出了重要贡献。',
    height INTEGER DEFAULT 180,
    weight INTEGER DEFAULT 80,
    birth_date TEXT DEFAULT '1972-03-15',
    birth_place TEXT DEFAULT '加利福尼亚州，旧金山',
    email TEXT DEFAULT 'jiang.bai@state.gov',
    phone TEXT DEFAULT '+1 (202) 555-0198',
    address TEXT DEFAULT '1600 Pennsylvania Avenue NW, Washington, DC 20500',
    twitter TEXT DEFAULT '@JiangBai_US',
    linkedin TEXT DEFAULT 'jiangbai',
    photo_url TEXT DEFAULT '/uploads/default-avatar.png',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS timeline (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS speeches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT DEFAULT '演讲',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    level INTEGER DEFAULT 80,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK(id = 1),
    username TEXT NOT NULL DEFAULT 'admin',
    password_hash TEXT NOT NULL
  );
`);

const existingProfile = db.prepare('SELECT COUNT(*) as count FROM profile').get();
if (existingProfile.count === 0) {
  db.prepare(`
    INSERT INTO profile (name, title, subtitle, bio, height, weight, birth_date, birth_place, email, phone, address, twitter, linkedin)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run('姜柏', '美国国家秘书长', '致力于美中友好关系发展',
    '姜柏先生是美国杰出的政治家和外交家，现任美国国家秘书长。他长期致力于推动美中两国在各领域的交流与合作，为促进世界和平与发展做出了重要贡献。',
    180, 80, '1972-03-15', '加利福尼亚州，旧金山',
    'jiang.bai@state.gov', '+1 (202) 555-0198',
    '1600 Pennsylvania Avenue NW, Washington, DC 20500',
    '@JiangBai_US', 'jiangbai');
}

const existingTimeline = db.prepare('SELECT COUNT(*) as count FROM timeline').get();
if (existingTimeline.count === 0) {
  const insertTimeline = db.prepare('INSERT INTO timeline (year, title, description, sort_order) VALUES (?, ?, ?, ?)');
  insertTimeline.run('2024-至今', '美国国家秘书长', '出任美国国家秘书长，全面负责国家行政事务协调与对外关系。', 1);
  insertTimeline.run('2020-2024', '美国副国务卿', '担任副国务卿，主管东亚及太平洋事务。', 2);
  insertTimeline.run('2016-2020', '美国驻华大使馆公使', '促进美中经贸文化交流，推动双边关系健康发展。', 3);
  insertTimeline.run('2012-2016', '加州大学伯克利分校 国际关系学教授', '从事国际关系研究与教学，发表多篇重要学术论文。', 4);
  insertTimeline.run('2008-2012', '美国国务院东亚局 高级顾问', '为美国对华政策提供战略咨询。', 5);
  insertTimeline.run('2004-2008', '哈佛大学肯尼迪政府学院 博士', '获得公共政策博士学位。', 6);
}

const existingSpeeches = db.prepare('SELECT COUNT(*) as count FROM speeches').get();
if (existingSpeeches.count === 0) {
  const insertSpeech = db.prepare('INSERT INTO speeches (title, date, content, category) VALUES (?, ?, ?, ?)');
  insertSpeech.run('关于加强美中合作关系的讲话', '2025-03-15',
    '女士们，先生们，今天我非常荣幸能够在此就美中关系发表讲话。作为世界上最大的两个经济体，美国和中国之间的关系不仅关系到两国人民的福祉，也关系到全球的和平与繁荣。我们必须本着相互尊重、平等互利的原则，推动两国关系健康稳定发展。', '外交政策');
  insertSpeech.run('科技创新与全球治理', '2025-01-20',
    '在这个科技飞速发展的时代，我们必须加强国际合作，共同应对气候变化、人工智能治理、网络安全等全球性挑战。只有携手合作，我们才能为子孙后代创造一个更加美好的世界。', '科技');
  insertSpeech.run('纪念联合国成立80周年讲话', '2024-10-24',
    '联合国成立80年来，为维护世界和平、促进共同发展发挥了不可替代的作用。美国将继续坚定支持联合国在国际事务中的核心地位，推动多边主义和国际合作。', '国际事务');
}

const existingSkills = db.prepare('SELECT COUNT(*) as count FROM skills').get();
if (existingSkills.count === 0) {
  const insertSkill = db.prepare('INSERT INTO skills (name, level, sort_order) VALUES (?, ?, ?)');
  insertSkill.run('外交谈判', 95, 1);
  insertSkill.run('公共政策', 92, 2);
  insertSkill.run('危机管理', 88, 3);
  insertSkill.run('国际关系', 96, 4);
  insertSkill.run('多语言沟通', 90, 5);
  insertSkill.run('战略规划', 87, 6);
}

const existingAdmin = db.prepare('SELECT COUNT(*) as count FROM admin').get();
if (existingAdmin.count === 0) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO admin (username, password_hash) VALUES (?, ?)').run('admin', hash);
}

console.log('数据库初始化完成！');
console.log('管理员账号: admin');
console.log('管理员密码: admin123');
console.log('请立即修改默认密码！');

db.close();
