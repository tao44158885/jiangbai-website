const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const DB_PATH = path.join(__dirname, 'data.json');

// JSON Database helpers
function readDB() {
  if (!fs.existsSync(DB_PATH)) return getDefaultData();
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function getDefaultData() {
  const hash = bcrypt.hashSync('admin123', 10);
  return {
    profile: {
      name: '姜柏',
      title: '美国国家秘书长',
      subtitle: '致力于美中友好关系发展',
      bio: '姜柏先生是美国杰出的政治家和外交家，现任美国国家秘书长。他长期致力于推动美中两国在各领域的交流与合作，为促进世界和平与发展做出了重要贡献。',
      height: 180,
      weight: 80,
      birth_date: '1972-03-15',
      birth_place: '加利福尼亚州，旧金山',
      email: 'jiang.bai@state.gov',
      phone: '+1 (202) 555-0198',
      address: '1600 Pennsylvania Avenue NW, Washington, DC 20500',
      twitter: '@JiangBai_US',
      linkedin: 'jiangbai',
      photo_url: ''
    },
    timeline: [
      { id: 1, year: '2024-至今', title: '美国国家秘书长', description: '出任美国国家秘书长，全面负责国家行政事务协调与对外关系。', sort_order: 1 },
      { id: 2, year: '2020-2024', title: '美国副国务卿', description: '担任副国务卿，主管东亚及太平洋事务。', sort_order: 2 },
      { id: 3, year: '2016-2020', title: '美国驻华大使馆公使', description: '促进美中经贸文化交流，推动双边关系健康发展。', sort_order: 3 },
      { id: 4, year: '2012-2016', title: '加州大学伯克利分校 国际关系学教授', description: '从事国际关系研究与教学，发表多篇重要学术论文。', sort_order: 4 },
      { id: 5, year: '2008-2012', title: '美国国务院东亚局 高级顾问', description: '为美国对华政策提供战略咨询。', sort_order: 5 },
      { id: 6, year: '2004-2008', title: '哈佛大学肯尼迪政府学院 博士', description: '获得公共政策博士学位。', sort_order: 6 }
    ],
    speeches: [
      { id: 1, title: '关于加强美中合作关系的讲话', date: '2025-03-15', content: '女士们，先生们，今天我非常荣幸能够在此就美中关系发表讲话。作为世界上最大的两个经济体，美国和中国之间的关系不仅关系到两国人民的福祉，也关系到全球的和平与繁荣。我们必须本着相互尊重、平等互利的原则，推动两国关系健康稳定发展。', category: '外交政策' },
      { id: 2, title: '科技创新与全球治理', date: '2025-01-20', content: '在这个科技飞速发展的时代，我们必须加强国际合作，共同应对气候变化、人工智能治理、网络安全等全球性挑战。只有携手合作，我们才能为子孙后代创造一个更加美好的世界。', category: '科技' },
      { id: 3, title: '纪念联合国成立80周年讲话', date: '2024-10-24', content: '联合国成立80年来，为维护世界和平、促进共同发展发挥了不可替代的作用。美国将继续坚定支持联合国在国际事务中的核心地位，推动多边主义和国际合作。', category: '国际事务' }
    ],
    skills: [
      { id: 1, name: '外交谈判', level: 95, sort_order: 1 },
      { id: 2, name: '公共政策', level: 92, sort_order: 2 },
      { id: 3, name: '危机管理', level: 88, sort_order: 3 },
      { id: 4, name: '国际关系', level: 96, sort_order: 4 },
      { id: 5, name: '多语言沟通', level: 90, sort_order: 5 },
      { id: 6, name: '战略规划', level: 87, sort_order: 6 }
    ],
    admin: { username: 'admin', password_hash: hash },
    nextId: { timeline: 7, speeches: 4, skills: 7 }
  };
}

// Initialize DB on first run
if (!fs.existsSync(DB_PATH)) {
  writeDB(getDefaultData());
  console.log('数据库已初始化，默认管理员: admin / admin123');
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(session({
  secret: 'jiangbai-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// File upload config
const storage = multer.diskStorage({
  destination: path.join(__dirname, 'uploads'),
  filename: (req, file, cb) => {
    cb(null, 'photo-' + Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// Admin middleware
function requireAdmin(req, res, next) {
  if (req.session.isAdmin) return next();
  res.redirect('/admin/login');
}

// ============ PUBLIC ROUTES ============

app.get('/', (req, res) => {
  const db = readDB();
  res.render('index', {
    profile: db.profile,
    timeline: db.timeline.sort((a, b) => a.sort_order - b.sort_order),
    speeches: db.speeches.sort((a, b) => b.date.localeCompare(a.date)),
    skills: db.skills.sort((a, b) => a.sort_order - b.sort_order)
  });
});

// ============ ADMIN AUTH ROUTES ============

app.get('/admin/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/admin/login', (req, res) => {
  const { username, password } = req.body;
  const db = readDB();
  if (username === db.admin.username && bcrypt.compareSync(password, db.admin.password_hash)) {
    req.session.isAdmin = true;
    return res.redirect('/admin');
  }
  res.render('login', { error: '用户名或密码错误' });
});

app.get('/admin/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

// ============ ADMIN PAGE ============

app.get('/admin', requireAdmin, (req, res) => {
  const db = readDB();
  res.render('admin', {
    profile: db.profile,
    timeline: db.timeline.sort((a, b) => a.sort_order - b.sort_order),
    speeches: db.speeches.sort((a, b) => b.date.localeCompare(a.date)),
    skills: db.skills.sort((a, b) => a.sort_order - b.sort_order),
    success: req.query.success || null,
    error: null
  });
});

// ============ API: PROFILE ============

app.post('/api/profile', requireAdmin, upload.single('photo'), (req, res) => {
  const db = readDB();
  const { name, title, subtitle, bio, height, weight, birth_date, birth_place, email, phone, address, twitter, linkedin } = req.body;
  Object.assign(db.profile, {
    name, title, subtitle, bio,
    height: parseInt(height),
    weight: parseInt(weight),
    birth_date, birth_place, email, phone, address, twitter, linkedin
  });
  if (req.file) db.profile.photo_url = '/uploads/' + req.file.filename;
  writeDB(db);
  res.redirect('/admin?success=profile');
});

// ============ API: TIMELINE ============

app.post('/api/timeline/add', requireAdmin, (req, res) => {
  const db = readDB();
  const { year, title, description, sort_order } = req.body;
  db.timeline.push({
    id: db.nextId.timeline++,
    year, title, description,
    sort_order: parseInt(sort_order) || 0
  });
  writeDB(db);
  res.redirect('/admin?success=timeline');
});

app.post('/api/timeline/edit/:id', requireAdmin, (req, res) => {
  const db = readDB();
  const item = db.timeline.find(t => t.id === parseInt(req.params.id));
  if (item) {
    item.year = req.body.year;
    item.title = req.body.title;
    item.description = req.body.description;
    item.sort_order = parseInt(req.body.sort_order);
    writeDB(db);
  }
  res.redirect('/admin?success=timeline');
});

app.get('/api/timeline/delete/:id', requireAdmin, (req, res) => {
  const db = readDB();
  db.timeline = db.timeline.filter(t => t.id !== parseInt(req.params.id));
  writeDB(db);
  res.redirect('/admin?success=timeline');
});

// ============ API: SPEECHES ============

app.post('/api/speeches/add', requireAdmin, (req, res) => {
  const db = readDB();
  const { title, date, content, category } = req.body;
  db.speeches.push({ id: db.nextId.speeches++, title, date, content, category });
  writeDB(db);
  res.redirect('/admin?success=speech');
});

app.post('/api/speeches/edit/:id', requireAdmin, (req, res) => {
  const db = readDB();
  const item = db.speeches.find(s => s.id === parseInt(req.params.id));
  if (item) {
    item.title = req.body.title;
    item.date = req.body.date;
    item.content = req.body.content;
    item.category = req.body.category;
    writeDB(db);
  }
  res.redirect('/admin?success=speech');
});

app.get('/api/speeches/delete/:id', requireAdmin, (req, res) => {
  const db = readDB();
  db.speeches = db.speeches.filter(s => s.id !== parseInt(req.params.id));
  writeDB(db);
  res.redirect('/admin?success=speech');
});

// ============ API: SKILLS ============

app.post('/api/skills/add', requireAdmin, (req, res) => {
  const db = readDB();
  db.skills.push({
    id: db.nextId.skills++,
    name: req.body.name,
    level: parseInt(req.body.level),
    sort_order: parseInt(req.body.sort_order) || 0
  });
  writeDB(db);
  res.redirect('/admin?success=skill');
});

app.post('/api/skills/edit/:id', requireAdmin, (req, res) => {
  const db = readDB();
  const item = db.skills.find(s => s.id === parseInt(req.params.id));
  if (item) {
    item.name = req.body.name;
    item.level = parseInt(req.body.level);
    item.sort_order = parseInt(req.body.sort_order);
    writeDB(db);
  }
  res.redirect('/admin?success=skill');
});

app.get('/api/skills/delete/:id', requireAdmin, (req, res) => {
  const db = readDB();
  db.skills = db.skills.filter(s => s.id !== parseInt(req.params.id));
  writeDB(db);
  res.redirect('/admin?success=skill');
});

// ============ API: CHANGE PASSWORD ============

app.post('/api/change-password', requireAdmin, (req, res) => {
  const db = readDB();
  const { current_password, new_password, confirm_password } = req.body;
  if (new_password !== confirm_password) {
    return renderAdminWithMessage(req, res, null, '两次输入的新密码不一致');
  }
  if (!bcrypt.compareSync(current_password, db.admin.password_hash)) {
    return renderAdminWithMessage(req, res, null, '当前密码错误');
  }
  db.admin.password_hash = bcrypt.hashSync(new_password, 10);
  writeDB(db);
  res.redirect('/admin?success=password');
});

function renderAdminWithMessage(req, res, success, error) {
  const db = readDB();
  res.render('admin', {
    profile: db.profile,
    timeline: db.timeline.sort((a, b) => a.sort_order - b.sort_order),
    speeches: db.speeches.sort((a, b) => b.date.localeCompare(a.date)),
    skills: db.skills.sort((a, b) => a.sort_order - b.sort_order),
    success, error
  });
}

// Create uploads dir if not exists
if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads'));
}

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('');
  console.log('========================================');
  console.log('  姜柏个人官方网站已启动!');
  console.log('  前台页面: http://localhost:' + PORT);
  console.log('  管理后台: http://localhost:' + PORT + '/admin/login');
  console.log('  管理员账号: admin / admin123');
  console.log('========================================');
  console.log('');
});
