// 앱의 상태와 로직을 캡슐화한 객체
const appContext = {
    // 상태 변수들
    currentTab: 'learn',
    score: 0,
    combo: 0,
    isPlaying: false,
    currentQuestion: { num1: 0, num2: 0, answer: 0 },
    
    // 알록달록한 버튼 색상 배열
    colors: ['#ff7675', '#74b9ff', '#55efc4', '#ffeaa7', '#a29bfe', '#fd79a8', '#00cec9', '#fab1a0'],

    // 앱 초기화 
    init() {
        this.renderDanButtons();
        // 콘솔에 귀여운 메시지
        console.log("🐤 알록달록 무지개 구구단 앱 로딩 완료!");
    },

    // 화면 탭 전환 함수
    switchTab(tabId) {
        this.currentTab = tabId;
        
        // 탭 버튼 활성화 처리
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`tab-${tabId}`).classList.add('active');

        // 뷰 전환
        document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
        document.getElementById(`view-${tabId}`).classList.add('active');
        
        // 게임 탭을 떠나면 게임 초기화
        if (tabId !== 'game') {
            this.stopGame();
        }
    },

    /* ==================================================================== */
    /* 학습 모드 (구구단 놀이) 로직 */
    /* ==================================================================== */

    // 2단~9단 버튼 동적 생성
    renderDanButtons() {
        const container = document.querySelector('.dan-selector');
        container.innerHTML = '';
        
        for(let i = 2; i <= 9; i++) {
            const btn = document.createElement('button');
            btn.className = 'btn-dan';
            btn.textContent = `${i}단`;
            // 단마다 색상을 다르게 적용
            btn.style.backgroundColor = this.colors[i-2];
            btn.style.boxShadow = `0 5px 0px ${this.darkenColor(this.colors[i-2])}`;
            
            btn.onclick = () => this.showLearningBoard(i, btn.style.backgroundColor);
            container.appendChild(btn);
        }
    },

    // 특정 단 클릭 시 펼쳐지는 구구단 보드
    showLearningBoard(dan, color) {
        const board = document.getElementById('learning-board');
        board.innerHTML = '';
        board.classList.remove('hidden');
        board.style.borderColor = color;

        // 약간의 딜레이를 주며 순차적으로 표시되는 애니메이션 효과
        for(let i = 1; i <= 9; i++) {
            const row = document.createElement('div');
            row.className = 'calc-row';
            row.style.animation = `fadeIn 0.3s ease forwards`;
            row.style.animationDelay = `${i * 0.05}초`;
            row.style.opacity = '0'; // 애니메이션 시작 전 투명하게
            
            row.innerHTML = `
                <span style="color: ${color}; font-weight:bold;">${dan} x ${i}</span>
                <span>=</span>
                <span style="font-weight:bold;">${dan * i}</span>
            `;
            
            // 줄 클릭 시 통통 튀는 이펙트와 작은 폭죽
            row.onclick = (e) => {
                this.playAudioWow();
                confetti({
                    particleCount: 15,
                    spread: 40,
                    origin: { 
                        x: e.clientX / window.innerWidth, 
                        y: e.clientY / window.innerHeight 
                    },
                    colors: [color, '#ffffff']
                });
            };

            board.appendChild(row);
        }
    },

    /* ==================================================================== */
    /* 게임 모드 (구구단 퀴즈방) 로직 */
    /* ==================================================================== */

    startGame() {
        this.isPlaying = true;
        this.score = 0;
        this.combo = 0;
        
        this.updateScoreDisplay();
        
        document.getElementById('btn-start-game').classList.add('hidden');
        document.getElementById('answer-input-zone').classList.remove('hidden');
        
        const input = document.getElementById('answer-input');
        input.disabled = false;
        
        // 첫 번째 문제 출제
        this.nextQuestion();
        
        // Confetti 샤워 환영!
        this.fireConfetti(100);
    },

    stopGame() {
        this.isPlaying = false;
        document.getElementById('btn-start-game').classList.remove('hidden');
        document.getElementById('answer-input-zone').classList.add('hidden');
        document.getElementById('quiz-question').textContent = "시작 버튼을 눌러주세요!";
    },

    nextQuestion() {
        const num1 = Math.floor(Math.random() * 8) + 2; // 2~9
        const num2 = Math.floor(Math.random() * 9) + 1; // 1~9
        this.currentQuestion = {
            num1,
            num2,
            answer: num1 * num2
        };

        const quizText = document.getElementById('quiz-question');
        quizText.textContent = `${num1} X ${num2} = ?`;
        
        // 퀴즈 박스 배경색 랜덤 변경
        const randomColor = this.colors[Math.floor(Math.random() * this.colors.length)];
        const quizBox = document.getElementById('quiz-box');
        quizBox.style.backgroundColor = randomColor;
        quizBox.style.boxShadow = `0 8px 0px ${this.darkenColor(randomColor)}`;

        // 입력창 초기화 및 포커스
        const input = document.getElementById('answer-input');
        input.value = '';
        input.focus();
    },

    submitAnswer() {
        if (!this.isPlaying) return;

        const input = document.getElementById('answer-input');
        const userAnswer = parseInt(input.value);
        const quizBox = document.getElementById('quiz-box');

        if (isNaN(userAnswer)) return;

        if (userAnswer === this.currentQuestion.answer) {
            // 정답!
            this.combo++;
            let points = 10;
            if (this.combo > 1) points += (this.combo * 5); // 콤보 보너스!
            
            this.score += points;
            this.updateScoreDisplay();
            
            // 색종이 터뜨리기
            this.fireConfetti(30 + (this.combo * 10));
            this.playAudioWow();
            
            // 콤보 애니메이션 재시작 트릭
            const comboEl = document.getElementById('combo-display');
            comboEl.style.animation = 'none';
            comboEl.offsetHeight; // force reflow
            comboEl.style.animation = null;

            this.nextQuestion();
        } else {
            // 오답!
            this.combo = 0;
            this.updateScoreDisplay();

            // 부르르 떨기 효과
            quizBox.classList.add('shake');
            setTimeout(() => quizBox.classList.remove('shake'), 500);
            
            // 입력창 오류 표시
            input.value = '';
            input.focus();
        }
    },

    // 엔터키 지원
    handleEnterKey(event) {
        if (event.key === 'Enter') {
            this.submitAnswer();
        }
    },

    updateScoreDisplay() {
        document.getElementById('score-display').textContent = this.score;
        const comboEl = document.getElementById('combo-display');
        
        if (this.combo >= 2) {
            comboEl.textContent = `🔥 ${this.combo} COMBO!`;
            comboEl.classList.remove('hidden');
        } else {
            comboEl.classList.add('hidden');
        }
    },

    /* ==================================================================== */
    /* 유틸리티 및 시각적/청각적 효과 */
    /* ==================================================================== */

    fireConfetti(amount = 50) {
        // canvas-confetti 라이브러리 사용
        if(typeof confetti !== 'undefined') {
            confetti({
                particleCount: amount,
                spread: 70,
                origin: { y: 0.6 },
                zIndex: 9999
            });
        }
    },

    playAudioWow() {
        // 브라우저 내장 오디오(Oscillator)를 사용하여 간단한 뾰롱 소리 생성
        // AudioContext는 유저 인터랙션 이후에만 동작합니다.
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine'; // 부드러운 소리
            osc.frequency.setValueAtTime(600, ctx.currentTime); // 뾰
            osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1); // 롱~

            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start();
            osc.stop(ctx.currentTime + 0.3);
        } catch (e) {
            // AudioContext 미지원 브라우저는 조용히 패스
            console.log("Audio not supported");
        }
    },

    // 그림자 효과를 위해 색상을 조금 어둡게 만드는 유틸 하드코딩
    darkenColor(colorHex) {
        // 간단한 매핑
        const map = {
            '#ff7675': '#d63031',
            '#74b9ff': '#0984e3',
            '#55efc4': '#00b894',
            '#ffeaa7': '#fdcb6e',
            '#a29bfe': '#6c5ce7',
            '#fd79a8': '#e84393',
            '#00cec9': '#00b894', // fallback
            '#fab1a0': '#e17055'
        };
        return map[colorHex] || '#333333';
    }
};

// DOM 로드 완료 시 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    appContext.init();
});
