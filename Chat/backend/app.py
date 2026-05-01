from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import sqlite3
import os
import hashlib
import hmac
import jwt
import datetime
from functools import wraps

app = Flask(__name__,
            static_folder='../',
            static_url_path='')
CORS(app)

# JWT Secret
JWT_SECRET = os.environ.get('JWT_SECRET', 'edubot-python-secret')

# Database setup
def get_db():
    db = sqlite3.connect('chat.db')
    db.row_factory = sqlite3.Row
    return db

def init_db():
    with get_db() as db:
        db.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                verified BOOLEAN DEFAULT 0,
                verification_code TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')

        db.execute('''
            CREATE TABLE IF NOT EXISTS chat_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                message TEXT NOT NULL,
                response TEXT NOT NULL,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')

        db.execute('''
            CREATE TABLE IF NOT EXISTS materials (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT,
                type TEXT,
                tag TEXT
            )
        ''')

        db.execute('''
            CREATE TABLE IF NOT EXISTS quick_questions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                text TEXT NOT NULL
            )
        ''')

        # Insert sample data
        insert_sample_data(db)

def insert_sample_data(db):
    # Materials
    materials = [
        ("Clean Code: A Handbook of Agile Software Craftsmanship",
         "Kod kalitesi ve iyi yazılım geliştirme pratikleri (Sayfa 1-50).", "PDF", "PDF"),
        ("Video: Design Patterns",
         "Gang of Four tasarım desenleri ve uygulamaları.", "VIDEO", "VİDEO")
    ]

    for material in materials:
        db.execute('INSERT OR IGNORE INTO materials (title, description, type, tag) VALUES (?, ?, ?, ?)', material)

    # Quick questions
    questions = [
        "Agile metodolojisi nedir?",
        "SOLID prensipleri nelerdir?",
        "Git ve GitHub arasındaki fark nedir?",
        "RESTful API nedir?",
        "Mikroservis mimarisi avantajları nelerdir?",
        "Test-driven development (TDD) nedir?",
        "Continuous Integration/Continuous Deployment (CI/CD) nedir?",
        "Design Patterns nedir? Örnek verin."
    ]

    for question in questions:
        db.execute('INSERT OR IGNORE INTO quick_questions (text) VALUES (?)', (question,))

# Initialize database
init_db()

# JWT token required decorator
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization', '').replace('Bearer ', '')
        if not token:
            return jsonify({'error': 'Token gerekli.'}), 401

        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
            current_user_id = payload['user_id']
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token süresi dolmuş.'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Geçersiz token.'}), 401

        return f(current_user_id, *args, **kwargs)
    return decorated

# Password hashing
def hash_password(password, salt=None):
    if salt is None:
        salt = os.urandom(16).hex()
    hash_obj = hashlib.scrypt(password.encode(), salt=salt.encode(), n=16384, r=8, p=1)
    return salt, hash_obj.hex()

def verify_password(password, salt, stored_hash):
    _, hash_obj = hash_password(password, salt)
    return hmac.compare_digest(hash_obj, stored_hash)

# Generate verification code
def generate_verification_code():
    import random
    return str(random.randint(100000, 999999))

# Chat service (Python version)
class ChatService:
    def __init__(self):
        self.knowledge_base = [
            {
                'keywords': ['agile', 'metodoloji'],
                'reply': 'Agile, yazılım geliştirme süreçlerinde esnek ve iterative bir yaklaşım. Scrum, Kanban gibi metodolojiler agile\'ın bir parçasıdır.'
            },
            {
                'keywords': ['solid', 'prensipleri'],
                'reply': 'SOLID prensipleri: Single Responsibility, Open-Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.'
            },
            {
                'keywords': ['git', 'github', 'fark'],
                'reply': 'Git versiyon kontrol sistemi, GitHub ise Git reposunu barındıran web platformu. Git local, GitHub remote collaboration için.'
            },
            {
                'keywords': ['restful', 'api'],
                'reply': 'RESTful API, Representational State Transfer prensiplerine uygun web servisleri. HTTP metodları ile CRUD işlemleri.'
            },
            {
                'keywords': ['mikroservis', 'microservice', 'mimarisi'],
                'reply': 'Mikroservis mimarisi, büyük uygulamaları küçük, bağımsız servisler halinde bölme yaklaşımı. Ölçeklenebilirlik ve bakım kolaylığı sağlar.'
            },
            {
                'keywords': ['tdd', 'test driven development'],
                'reply': 'TDD, önce test yazma sonra kod yazma yaklaşımı. Kod kalitesini artırır ve refactoring\'i kolaylaştırır.'
            },
            {
                'keywords': ['ci', 'cd', 'continuous integration', 'continuous deployment'],
                'reply': 'CI/CD, sürekli entegrasyon ve dağıtım. Kod değişikliklerini otomatik test ve deploy etme süreci.'
            },
            {
                'keywords': ['design patterns', 'tasarım desenleri'],
                'reply': 'Design Patterns, tekrar eden problemler için kanıtlanmış çözümler. Singleton, Factory, Observer gibi desenler var.'
            }
        ]

    def get_response(self, message):
        message_lower = message.lower()

        for entry in self.knowledge_base:
            if any(keyword in message_lower for keyword in entry['keywords']):
                return {
                    'reply': entry['reply'],
                    'source': 'knowledge-base'
                }

        return {
            'reply': 'Bu konuda doğrudan bir yanıt bulamadım. Yazılım mühendisliği konularında Agile, SOLID, Design Patterns gibi temel kavramlar hakkında sorularınızı bekliyorum.',
            'source': 'fallback'
        }

chat_service = ChatService()

import os

# Routes
@app.route('/', methods=['GET'])
def index():
    try:
        file_path = os.path.join(os.path.dirname(__file__), '..', 'code.html')
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return f"File not found at {file_path}", 404

@app.route('/<path:path>', methods=['GET'])
def serve_static(path):
    try:
        file_path = os.path.join(os.path.dirname(__file__), '..', path)
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except FileNotFoundError:
        return f"File not found at {file_path}", 404

@app.route('/api/status', methods=['GET'])
def status():
    return jsonify({
        'status': 'online',
        'app': 'Edubot-Python Backend',
        'mode': 'active-analysis'
    })

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.get_json()
    if not data or 'message' not in data:
        return jsonify({'error': 'Geçerli bir message alanı sağlayın.'}), 400

    response = chat_service.get_response(data['message'])
    return jsonify(response)

@app.route('/api/materials', methods=['GET'])
def get_materials():
    with get_db() as db:
        materials = db.execute('SELECT * FROM materials').fetchall()
        return jsonify({'materials': [dict(row) for row in materials]})

@app.route('/api/quick-questions', methods=['GET'])
def get_quick_questions():
    with get_db() as db:
        questions = db.execute('SELECT * FROM quick_questions').fetchall()
        return jsonify({'quickQuestions': [dict(row) for row in questions]})

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'error': 'Email ve şifre gerekli.'}), 400

    salt, hashed = hash_password(password)
    verification_code = generate_verification_code()

    try:
        with get_db() as db:
            db.execute(
                'INSERT INTO users (email, password, verification_code) VALUES (?, ?, ?)',
                (email, f'{salt}:{hashed}', verification_code)
            )
            user_id = db.execute('SELECT last_insert_rowid()').fetchone()[0]

        return jsonify({
            'message': 'Kayıt başarılı. Doğrulama kodu gönderildi.',
            'user': {'id': user_id, 'email': email, 'verified': False},
            'verificationCode': verification_code
        })
    except sqlite3.IntegrityError:
        return jsonify({'error': 'Bu email zaten kayıtlı.'}), 400

@app.route('/api/auth/verify', methods=['POST'])
def verify():
    data = request.get_json()
    email = data.get('email')
    code = data.get('code')

    with get_db() as db:
        user = db.execute(
            'SELECT * FROM users WHERE email = ? AND verification_code = ?',
            (email, code)
        ).fetchone()

        if not user:
            return jsonify({'error': 'Geçersiz doğrulama kodu.'}), 400

        db.execute(
            'UPDATE users SET verified = 1, verification_code = NULL WHERE id = ?',
            (user['id'],)
        )

        return jsonify({
            'message': 'Hesap doğrulandı.',
            'user': {'id': user['id'], 'email': user['email'], 'verified': True}
        })

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    with get_db() as db:
        user = db.execute('SELECT * FROM users WHERE email = ?', (email,)).fetchone()

        if not user:
            return jsonify({'error': 'Kullanıcı bulunamadı.'}), 400

        if not user['verified']:
            return jsonify({'error': 'Hesabınız henüz doğrulanmamış.'}), 400

        salt, stored_hash = user['password'].split(':')
        if not verify_password(password, salt, stored_hash):
            return jsonify({'error': 'Geçersiz şifre.'}), 400

        token = jwt.encode({
            'user_id': user['id'],
            'email': user['email'],
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24)
        }, JWT_SECRET, algorithm='HS256')

        return jsonify({
            'token': token,
            'user': {'id': user['id'], 'email': user['email']}
        })

@app.route('/api/auth/me', methods=['GET'])
@token_required
def get_me(current_user_id):
    with get_db() as db:
        user = db.execute(
            'SELECT id, email, verified FROM users WHERE id = ?',
            (current_user_id,)
        ).fetchone()

        if not user:
            return jsonify({'error': 'Kullanıcı bulunamadı.'}), 404

        return jsonify({'user': dict(user)})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)