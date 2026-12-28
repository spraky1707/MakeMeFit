let currentUser = null;

async function registerUser() {
    const name = document.getElementById('reg-name').value;
    const age = document.getElementById('reg-age').value;
    const gender = document.getElementById('reg-gender').value;
    const height = document.getElementById('reg-height').value; // cm
    const weight = document.getElementById('reg-weight').value; // kg
    const password = document.getElementById('reg-password').value;
    
    if(!name || !height || !weight || !password) {
        alert("Please fill all required fields (Name, Height, Weight, Password).");
        return;
    }

    try {
        const res = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, age, gender, height, weight, password })
        });
        
        const data = await res.json();
        
        if (data.success) {
            currentUser = data.user;
            activateDashboard();
        } else {
            alert("Error: " + data.error);
        }
    } catch (e) {
        console.error("Failed to connect to backend", e);
        alert("Could not connect to the backend server. Is it running?");
    }
}

function activateDashboard() {
    // Calculate BMI
    calculateBMI();
    
    // Switch View
    document.getElementById('auth-view').classList.remove('active');
    document.getElementById('dashboard-view').classList.add('active');
    
    document.getElementById('dash-name').innerText = currentUser.name;
    document.getElementById('user-name-display').innerText = currentUser.name.split(' ')[0];
}

function calculateBMI() {
    if(!currentUser) return;
    
    const hInMeters = currentUser.height / 100;
    const bmi = (currentUser.weight / (hInMeters * hInMeters)).toFixed(1);
    
    document.getElementById('bmi-val').innerText = bmi;
    document.getElementById('weight-val').innerText = currentUser.weight;
    
    let category = "";
    if(bmi < 18.5) category = "Underweight";
    else if(bmi < 25) category = "Normal";
    else if(bmi < 30) category = "Overweight";
    else category = "Obese";
    
    document.getElementById('bmi-status').innerText = category;
    updateRecommendations(category);
}

function updateRecommendations(category) {
    const dietTitle = document.getElementById('diet-plan-title');
    const dietDesc = document.getElementById('diet-plan-desc');
    const workTitle = document.getElementById('workout-plan-title');
    const workDesc = document.getElementById('workout-plan-desc');
    const workSched = document.getElementById('workout-schedule-desc');
    
    // Calculate personalized BMR (Mifflin-St Jeor Equation)
    let bmr = (10 * currentUser.weight) + (6.25 * currentUser.height) - (5 * currentUser.age);
    bmr += (currentUser.gender === 'male' || currentUser.gender === 'Male') ? 5 : -161;
    
    if(category === 'Underweight') {
        let tdee = Math.round(bmr * 1.5) + 500; // Hypercaloric target
        dietTitle.innerText = "High-Calorie Diet";
        dietDesc.innerText = `Based on your metabolism as a ${currentUser.age}-year-old, target ~${tdee} calories daily. Focus on nutrient-dense, calorie-rich foods like nuts, avocados, and lean proteins.`;
        workTitle.innerText = "Strength & Light Cardio";
        workDesc.innerText = "Focus on building healthy muscle mass safely.";
        workSched.innerHTML = `
            <ul style="color:var(--text-muted); margin-left: 20px; line-height: 1.6;">
                <li><b>Mon/Thu:</b> Compound lifting (Squats, Bench Press, Deadlifts) - 3 sets of 8 reps.</li>
                <li><b>Tue/Fri:</b> Upper body isolation (Bicep curls, Tricep extensions) & light core.</li>
                <li><b>Wed:</b> Rest or very light active recovery (15 min stretching).</li>
                <li><b>Weekend:</b> Rest periods. Avoid excess cardio to maintain caloric surplus.</li>
            </ul>`;
    } else if(category === 'Normal') {
        let tdee = Math.round(bmr * 1.55); // Maintenance
        dietTitle.innerText = "Balanced Diet";
        dietDesc.innerText = `Based on your body composition, maintain ~${tdee} calories daily to hold your current physique. Balance carbs, proteins, and healthy fats evenly.`;
        workTitle.innerText = "Cardio & Strength";
        workDesc.innerText = "A healthy 50/50 mix of resistance training and cardiovascular activities.";
        workSched.innerHTML = `
            <ul style="color:var(--text-muted); margin-left: 20px; line-height: 1.6;">
                <li><b>Mon/Wed/Fri:</b> Moderate weightlifting focused on full-body functional fitness.</li>
                <li><b>Tue/Thu:</b> 30-45 minutes of HIIT (High-Intensity Interval Training) or Running.</li>
                <li><b>Weekend:</b> 1 day of recreational sports (tennis, swimming) and 1 day of total rest.</li>
            </ul>`;
    } else if(category === 'Overweight') {
        let tdee = Math.round(bmr * 1.3) - 500; // Deficit
        dietTitle.innerText = "Low-Calorie Diet";
        dietDesc.innerText = `To safely lose weight, target a deficit of ~${tdee} calories daily. Focus on high-volume, low-calorie vegetables to stay satiated.`;
        workTitle.innerText = "Low-Impact Workouts";
        workDesc.innerText = `Protect your joints while burning fat effectively. Pushing ${currentUser.weight}kg requires patience.`;
        workSched.innerHTML = `
            <ul style="color:var(--text-muted); margin-left: 20px; line-height: 1.6;">
                <li><b>Mon/Wed/Fri:</b> 40 mins low-impact steady state cardio (Elliptical, Cycling).</li>
                <li><b>Tue/Thu:</b> Resistance band training & seated machine weights (12-15 reps).</li>
                <li><b>Sat:</b> Long, brisk walk (10,000 steps goal).</li>
                <li><b>Sun:</b> Deep stretching and joint mobility focus.</li>
            </ul>`;
    } else {
        let tdee = Math.round(bmr * 1.2) - 700; // Aggressive Deficit
        dietTitle.innerText = "Controlled Diet Plan";
        dietDesc.innerText = `Strict portion control. Limit caloric intake to ~${tdee} kcal daily. Prioritize extreme hydration and fiber-rich meals.`;
        workTitle.innerText = "Walking / Yoga Foundations";
        workDesc.innerText = "Start extremely slow to build a routine without risking injury.";
        workSched.innerHTML = `
            <ul style="color:var(--text-muted); margin-left: 20px; line-height: 1.6;">
                <li><b>Daily:</b> Two 15-minute gentle walks (morning and evening).</li>
                <li><b>Mon/Wed/Fri:</b> Chair yoga or water aerobics (swimming removes joint pressure completely).</li>
                <li><b>Tue/Thu:</b> Basic bodyweight mobility (assisted squats, wall pushups) - minimal reps.</li>
                <li><b>Tip:</b> Consistency is key; do not overexert. Your main goal is simply showing up daily.</li>
            </ul>`;
    }
}

function switchTab(event, tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    
    document.querySelectorAll('.nav-links li').forEach(el => el.classList.remove('active'));
    if(event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }
}

async function updateProgress() {
    const newWeight = document.getElementById('update-weight').value;
    if(newWeight && newWeight > 0) {
        
        try {
            const res = await fetch('/api/update-weight', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: currentUser.id, weight: newWeight })
            });
            const data = await res.json();
            
            if (data.success) {
                currentUser.weight = parseFloat(newWeight);
                calculateBMI();
                
                // random progress bar update for simple UI
                const rand = Math.floor(Math.random() * 60) + 20; 
                document.getElementById('progress-bar').style.width = rand + '%';
                alert("Progress Updated! Database successfully saved your new weight.");
            }
        } catch (e) {
            console.error(e);
            alert("Could not connect to database.");
        }
    }
}

function logout() {
    currentUser = null;
    document.getElementById('dashboard-view').classList.remove('active');
    document.getElementById('auth-view').classList.add('active');
    // Clear inputs
    document.getElementById('reg-password').value = '';
}
