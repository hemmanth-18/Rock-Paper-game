from flask import Flask, render_template, request, jsonify, session
import random, os

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'cipher-standalone-x9')

CHOICES = ['rock', 'paper', 'scissor']
BEATS   = {'rock': 'scissor', 'paper': 'rock', 'scissor': 'paper'}

def winner(u, c):
    if u == c: return 'draw'
    return 'user' if BEATS[u] == c else 'computer'

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/login', methods=['POST'])
def login():
    name = (request.json or {}).get('username', '').strip()
    if len(name) < 2:
        return jsonify(error='Min 2 characters'), 400
    session['user'] = name
    return jsonify(ok=True, username=name)

@app.route('/api/play', methods=['POST'])
def play():
    uc = (request.json or {}).get('choice', '').lower()
    if uc not in CHOICES:
        return jsonify(error='Bad choice'), 400
    cc = random.choice(CHOICES)
    return jsonify(user=uc, cpu=cc, result=winner(uc, cc))

@app.route('/api/session')
def get_session():
    return jsonify(username=session.get('user'))

@app.route('/api/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify(ok=True)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
