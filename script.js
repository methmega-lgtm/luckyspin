
const tg = window.Telegram?.WebApp;

if (tg) {
    tg.ready();
    tg.expand();
}

const TARGET = 100000;
const DAILY_LIMIT = 3;

// Replace with your actual Telegram bot link.
const BOT_LINK = "https://t.me/luckySpinRewardappbot";

const rewards = [100, 500, 100, 500, 100];

const colors = [
    "#382b16",
    "#a87928",
    "#24242f",
    "#89601c",
    "#302719"
];

const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");

const spinBtn = document.getElementById("spinBtn");
const redeemBtn = document.getElementById("redeemBtn");
const inviteBtn = document.getElementById("inviteBtn");

let spinning = false;
let rotation = 0;

function today() {
    return new Date().toISOString().slice(0, 10);
}

let data;

try {
    data = JSON.parse(localStorage.getItem("luckyspin"));
} catch {
    data = null;
}

if (!data) {
    data = {
        coins: 0,
        spins: 3,
        date: today(),
        history: []
    };
}

function saveData() {
    localStorage.setItem(
        "luckyspin",
        JSON.stringify(data)
    );
}

function resetDailySpins() {
    if (data.date !== today()) {
        data.date = today();
        data.spins = DAILY_LIMIT;
        saveData();
    }
}

function drawWheel(reveal = false) {
    const center = 300;
    const radius = 300;
    const slice = Math.PI * 2 / rewards.length;

    ctx.clearRect(0, 0, 600, 600);

    rewards.forEach((reward, i) => {
        const start = i * slice - Math.PI / 2;
        const end = start + slice;

        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius, start, end);
        ctx.closePath();

        ctx.fillStyle = colors[i];
        ctx.fill();

        ctx.strokeStyle = "#e5b64e";
        ctx.lineWidth = 3;
        ctx.stroke();

        const middle = start + slice / 2;

        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(middle + Math.PI / 2);

        ctx.fillStyle = "#ffe29a";
        ctx.textAlign = "center";
        ctx.font = "bold 48px Arial";

        ctx.fillText(
            reveal ? reward : "?",
            0,
            -190
        );

        if (reveal) {
            ctx.font = "20px Arial";
            ctx.fillText("COINS", 0, -155);
        }

        ctx.restore();
    });
}

function updateUI() {
    document.getElementById("balance").textContent =
        data.coins.toLocaleString();

    document.getElementById("progressText").textContent =
        `${data.coins.toLocaleString()} / 100,000 Coins`;

    document.getElementById("progressBar").style.width =
        Math.min(data.coins / TARGET * 100, 100) + "%";

    document.getElementById("spinCount").textContent =
        `${data.spins} / 3 Daily Spins`;

    spinBtn.disabled = spinning || data.spins <= 0;

    spinBtn.textContent = spinning
        ? "SPINNING..."
        : data.spins > 0
            ? "🎡 SPIN NOW"
            : "NO SPINS LEFT";

    redeemBtn.disabled = data.coins < TARGET;

    renderHistory();
}

function renderHistory() {
    const history = document.getElementById("history");

    history.replaceChildren();

    if (!data.history.length) {
        history.textContent = "No rewards yet";
        return;
    }

    data.history.slice(0, 5).forEach(reward => {
        const row = document.createElement("div");
        row.className = "history-item";

        const label = document.createElement("div");
        label.textContent = "Daily Spin";

        const amount = document.createElement("span");
        amount.textContent = `+${reward} Coins`;

        row.append(label, amount);
        history.appendChild(row);
    });
}

spinBtn.addEventListener("click", () => {
    resetDailySpins();

    if (spinning || data.spins <= 0) return;

    spinning = true;

    drawWheel(false);

    document.getElementById("result").textContent =
        "Good luck!";

    // Each of the five segments has an equal chance.
    const index = Math.floor(Math.random() * rewards.length);
    const reward = rewards[index];

    const slice = 360 / rewards.length;
    const targetAngle =
        (360 - (index * slice + slice / 2)) % 360;

    rotation =
        Math.ceil(rotation / 360) * 360
        + 360 * 6
        + targetAngle;

    canvas.style.transform = `rotate(${rotation}deg)`;

    data.spins--;
    data.coins += reward;
    data.history.unshift(reward);
    data.history = data.history.slice(0, 20);

    saveData();

    spinBtn.disabled = true;
    spinBtn.textContent = "SPINNING...";

    setTimeout(() => {
        drawWheel(true);

        document.getElementById("result").textContent =
            `🎉 You won ${reward} Coins!`;

        spinning = false;

        updateUI();

        tg?.HapticFeedback?.notificationOccurred("success");

    }, 4100);
});

inviteBtn.addEventListener("click", () => {
    if (BOT_LINK.includes("YOUR_BOT_USERNAME")) {
        alert("Configure the Telegram bot link first.");
        return;
    }

    const userId = tg?.initDataUnsafe?.user?.id;

    const link = userId
        ? `${BOT_LINK}?start=ref_${userId}`
        : BOT_LINK;

    const message =
        "Join LuckySpin and collect coins! 🍀";

    const shareURL =
        "https://t.me/share/url?url="
        + encodeURIComponent(link)
        + "&text="
        + encodeURIComponent(message);

    if (tg?.initData) {
        tg.openTelegramLink(shareURL);
    } else {
        window.open(shareURL, "_blank", "noopener");
    }
});

redeemBtn.addEventListener("click", () => {
    if (data.coins >= TARGET) {
        alert(
            "Target reached! Prize claims require server verification."
        );
    }
});

function updateTimer() {
    resetDailySpins();

    const now = new Date();
    const next = new Date(now);

    next.setUTCHours(24, 0, 0, 0);

    const seconds = Math.max(
        0,
        Math.floor((next - now) / 1000)
    );

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds % 3600 / 60);
    const secs = seconds % 60;

    document.getElementById("timer").textContent =
        `Next reset: ${hours}h ${minutes}m ${secs}s`;

    if (!spinning) updateUI();
}

resetDailySpins();
drawWheel();
updateUI();
updateTimer();

setInterval(updateTimer, 1000);

// Monetag In-App Ads
show_12399710({
    type: 'inApp',
    inAppSettings: {
        frequency: 2,
        capping: 0.1,
        interval: 30,
        timeout: 5,
        everyPage: false
    }
});