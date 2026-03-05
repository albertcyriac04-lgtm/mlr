/**
 * Income Predictor — Frontend Logic
 * Handles prediction form, model stats fetching, and UI animations.
 */

// ── DOM references ───────────────────────────────────────────────────
const predictForm = document.getElementById('predict-form');
const ageInput = document.getElementById('age-input');
const expInput = document.getElementById('exp-input');
const predictBtn = document.getElementById('predict-btn');
const resultCard = document.getElementById('result-card');
const resultContent = document.getElementById('result-content');
const placeholder = document.getElementById('result-placeholder');
const resultValue = document.getElementById('result-value');
const resultInputs = document.getElementById('result-inputs');
const resultBar = document.getElementById('result-bar');

// ── Helpers ──────────────────────────────────────────────────────────
function formatCurrency(num) {
    return '$' + Math.round(num).toLocaleString('en-US');
}

function showError(msg) {
    let toast = document.querySelector('.error-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'error-toast';
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
}

function setLoading(loading) {
    const btnText = predictBtn.querySelector('.btn-text');
    const btnLoader = predictBtn.querySelector('.btn-loader');
    if (loading) {
        btnText.hidden = true;
        btnLoader.hidden = false;
        predictBtn.disabled = true;
    } else {
        btnText.hidden = false;
        btnLoader.hidden = true;
        predictBtn.disabled = false;
    }
}

// Income range in the dataset (for the progress bar)
const MIN_INCOME = 28000;
const MAX_INCOME = 58000;

function incomePercent(income) {
    return Math.min(100, Math.max(0,
        ((income - MIN_INCOME) / (MAX_INCOME - MIN_INCOME)) * 100
    ));
}

// ── Animated number counter ──────────────────────────────────────────
function animateValue(el, target, prefix = '', suffix = '', duration = 900) {
    const start = 0;
    const startTime = performance.now();

    function update(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);           // ease-out cubic
        const current = start + (target - start) * eased;
        el.textContent = prefix + current.toLocaleString('en-US', {
            maximumFractionDigits: target % 1 !== 0 ? 4 : 0
        }) + suffix;
        if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

// ── Predict ──────────────────────────────────────────────────────────
predictForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const age = Number(ageInput.value);
    const experience = Number(expInput.value);

    if (!age || age < 18 || age > 70) { showError('Age must be between 18 and 70'); return; }
    if (experience < 0 || experience > 50) { showError('Experience must be between 0 and 50'); return; }

    setLoading(true);

    try {
        const res = await fetch('/predict', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ age, experience }),
        });
        const data = await res.json();

        if (!res.ok) {
            showError(data.error || 'Prediction failed');
            setLoading(false);
            return;
        }

        // Show result
        placeholder.hidden = true;
        resultContent.hidden = false;

        const income = data.predicted_income;
        resultValue.textContent = formatCurrency(income);
        resultInputs.innerHTML =
            `<span>Age: <strong>${age}</strong></span> &nbsp;·&nbsp; ` +
            `<span>Experience: <strong>${experience} yrs</strong></span>`;

        // Animate bar
        setTimeout(() => {
            resultBar.style.width = incomePercent(income) + '%';
        }, 100);

    } catch (err) {
        showError('Network error — is the server running?');
        console.error(err);
    } finally {
        setLoading(false);
    }
});

// ── Fetch & display model info ───────────────────────────────────────
async function loadModelInfo() {
    try {
        const res = await fetch('/model-info');
        const info = await res.json();

        const r2El = document.getElementById('stat-r2');
        const rmseEl = document.getElementById('stat-rmse');
        const ageCoefEl = document.getElementById('stat-age-coef');
        const expCoefEl = document.getElementById('stat-exp-coef');
        const interceptEl = document.getElementById('stat-intercept');
        const samplesEl = document.getElementById('stat-samples');

        animateValue(r2El, info.r2_score, '', '', 1200);
        animateValue(rmseEl, info.rmse, '$', '', 1200);
        animateValue(ageCoefEl, info.coefficients.age, '+$', '/yr', 1200);
        animateValue(expCoefEl, info.coefficients.experience, '+$', '/yr', 1200);
        animateValue(interceptEl, info.intercept, '$', '', 1200);
        samplesEl.textContent = info.training_samples + ' / ' + (info.training_samples + info.test_samples);

    } catch (err) {
        console.error('Failed to load model info:', err);
    }
}

// ── Intersection Observer for scroll animations ──────────────────────
function observeSections() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });

    document.querySelectorAll('.glass-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity .6s ease, transform .6s ease';
        observer.observe(card);
    });
}

// Add the .visible styles dynamically
const style = document.createElement('style');
style.textContent = `.glass-card.visible { opacity: 1 !important; transform: translateY(0) !important; }`;
document.head.appendChild(style);

// ── Init ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    loadModelInfo();
    observeSections();
});
