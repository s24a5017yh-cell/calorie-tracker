// DOM Elements
const profileForm = document.getElementById('profile-form');
const genderInput = document.getElementById('gender');
const ageInput = document.getElementById('age');
const heightInput = document.getElementById('height');
const weightInput = document.getElementById('weight');
const activityInput = document.getElementById('activity');

const burnedCaloriesDisplay = document.getElementById('burned-calories');
const intakeCaloriesDisplay = document.getElementById('intake-calories');
const calorieProgress = document.getElementById('calorie-progress');
const calorieMessage = document.getElementById('calorie-message');

const foodForm = document.getElementById('food-form');
const foodInput = document.getElementById('food-input');
const foodCaloriesInput = document.getElementById('food-calories');
const foodListElement = document.getElementById('food-list'); // datalist
const eatenListElement = document.getElementById('eaten-list');

// State
let targetCalories = 0;
let intakeCalories = 0;
let eatenFoods = [];

// 食材とカロリーのデータベース (100gまたは1人前あたりの目安)
const foodDatabase = [
    { name: '白米(茶碗1杯)', calories: 236 },
    { name: 'おにぎり(鮭)', calories: 175 },
    { name: 'おにぎり(梅)', calories: 170 },
    { name: '食パン(6枚切り1枚)', calories: 158 },
    { name: 'うどん(1玉)', calories: 242 },
    { name: 'ラーメン(醤油)', calories: 450 },
    { name: 'カレーライス', calories: 850 },
    { name: 'ハンバーグ', calories: 400 },
    { name: '唐揚げ(3個)', calories: 250 },
    { name: 'サラダ(ドレッシングなし)', calories: 30 },
    { name: '味噌汁', calories: 40 },
    { name: 'ゆで卵(1個)', calories: 75 },
    { name: '牛乳(200ml)', calories: 134 },
    { name: 'バナナ(1本)', calories: 86 },
    { name: 'りんご(1個)', calories: 140 },
    { name: 'ポテトチップス(1袋)', calories: 340 },
    { name: 'チョコレート(1枚)', calories: 280 }
];

// 初期化
function init() {
    // データリストを初期化
    foodDatabase.forEach(food => {
        const option = document.createElement('option');
        option.value = food.name;
        foodListElement.appendChild(option);
    });

    // イベントリスナーの登録
    profileForm.addEventListener('submit', handleProfileSubmit);
    foodForm.addEventListener('submit', handleFoodSubmit);
    
    // 入力が変更されたら自動計算を試みる
    profileForm.addEventListener('input', () => {
        if(profileForm.checkValidity()) {
            calculateCalories();
        }
    });

    // 食べ物の名前が入力されたとき、データベースにあればカロリーを自動入力する
    foodInput.addEventListener('input', handleFoodAutocomplete);
}

// プロフィールフォームの送信処理
function handleProfileSubmit(e) {
    e.preventDefault();
    calculateCalories();
}

// 消費カロリーの計算 (Mifflin-St Jeor式)
function calculateCalories() {
    const gender = genderInput.value;
    const age = parseFloat(ageInput.value);
    const height = parseFloat(heightInput.value);
    const weight = parseFloat(weightInput.value);
    const activityMultiplier = parseFloat(activityInput.value);

    if (!age || !height || !weight) return;

    let bmr; // 基礎代謝
    if (gender === 'male') {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
    } else {
        bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
    }

    // 1日の総消費カロリー (TDEE)
    targetCalories = Math.round(bmr * activityMultiplier);
    
    updateUI();
}

// 食べ物名入力時の自動補完ハンドラ
function handleFoodAutocomplete() {
    const inputText = foodInput.value.trim();
    if (!inputText) return;

    const matchedFood = foodDatabase.find(f => f.name === inputText);
    if (matchedFood) {
        foodCaloriesInput.value = matchedFood.calories;
    }
}

// 食事フォームの送信処理
function handleFoodSubmit(e) {
    e.preventDefault();
    
    const foodName = foodInput.value.trim();
    const calories = parseInt(foodCaloriesInput.value, 10);

    if (!foodName || isNaN(calories)) return;

    const newFood = {
        id: Date.now().toString(),
        name: foodName,
        calories: calories
    };

    eatenFoods.push(newFood);
    intakeCalories += calories;

    // フォームをリセット
    foodInput.value = '';
    foodCaloriesInput.value = '';
    foodInput.focus();

    renderFoodList();
    updateUI();
}

// 食事リストからの削除処理
function deleteFood(id) {
    const foodIndex = eatenFoods.findIndex(f => f.id === id);
    if (foodIndex > -1) {
        intakeCalories -= eatenFoods[foodIndex].calories;
        eatenFoods.splice(foodIndex, 1);
        renderFoodList();
        updateUI();
    }
}

// 食事リストの描画
function renderFoodList() {
    eatenListElement.innerHTML = '';

    if (eatenFoods.length === 0) {
        eatenListElement.innerHTML = '<li class="empty-state">まだ何も食べていません。</li>';
        return;
    }

    eatenFoods.forEach(food => {
        const li = document.createElement('li');
        
        const nameSpan = document.createElement('span');
        nameSpan.className = 'food-name';
        nameSpan.textContent = food.name;
        
        const calSpan = document.createElement('span');
        calSpan.className = 'food-cal';
        calSpan.textContent = `${food.calories} kcal`;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '✕';
        deleteBtn.title = '削除';
        deleteBtn.onclick = () => deleteFood(food.id);

        const infoDiv = document.createElement('div');
        infoDiv.appendChild(nameSpan);
        
        const rightDiv = document.createElement('div');
        rightDiv.style.display = 'flex';
        rightDiv.style.alignItems = 'center';
        rightDiv.appendChild(calSpan);
        rightDiv.appendChild(deleteBtn);

        li.appendChild(infoDiv);
        li.appendChild(rightDiv);
        eatenListElement.appendChild(li);
    });
}

// UI全体（数値とプログレスバー）の更新
function updateUI() {
    // 数値の表示をアニメーションさせる（簡易的）
    animateValue(burnedCaloriesDisplay, targetCalories);
    animateValue(intakeCaloriesDisplay, intakeCalories);

    // プログレスバーの更新
    if (targetCalories > 0) {
        let percentage = (intakeCalories / targetCalories) * 100;
        
        if (percentage > 100) {
            calorieProgress.style.width = '100%';
            calorieProgress.style.background = 'linear-gradient(90deg, #f59e0b, #ef4444)'; // 超過時は赤くする
            calorieMessage.textContent = `目標を ${intakeCalories - targetCalories} kcal オーバーしています！`;
            calorieMessage.style.color = 'var(--danger)';
        } else {
            calorieProgress.style.width = `${percentage}%`;
            calorieProgress.style.background = 'linear-gradient(90deg, var(--success), var(--warning))';
            calorieMessage.textContent = `あと ${targetCalories - intakeCalories} kcal 食べられます。`;
            calorieMessage.style.color = 'var(--text-main)';
        }
    } else {
        calorieProgress.style.width = '0%';
        calorieMessage.textContent = 'プロフィールを入力して計算を始めてください。';
        calorieMessage.style.color = 'var(--text-muted)';
    }
}

// 数値をスムーズに更新するアニメーション
function animateValue(obj, end, duration = 500) {
    let startTimestamp = null;
    const start = parseInt(obj.textContent) || 0;
    
    if(start === end) return;
    
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        obj.textContent = Math.floor(progress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            obj.textContent = end;
        }
    };
    window.requestAnimationFrame(step);
}

// 実行開始
document.addEventListener('DOMContentLoaded', init);
