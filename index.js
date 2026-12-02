const http = require('http');
http.createServer((req, res) => res.end('Ahmed Bot 24/7')).listen(process.env.PORT || 3000);

const { default: makeWASocket, useMultiFileAuthState, fetchLatestBaileysVersion, Browsers } = require('baileys');

const myNumber = "967730571356";
const channelJid = "120363411352994568@newsletter";
const bank = {};

async function startAhmedBot() {
    const { state, saveCreds } = await useMultiFileAuthState('session_ahmed');
    const { version } = await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        auth: state,
        printQRInTerminal: false,
        browser: Browsers.macOS("Desktop")
    });

    if (!sock.authState.creds.registered) {
        setTimeout(async () => {
            try {
                const code = await sock.requestPairingCode(myNumber);
                console.log("\n==================================");
                console.log("🔑 رمز الربط الخاص بك هو:", code);
                console.log("==================================\n");
            } catch (err) {}
        }, 5000);
    }

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        if (update.connection === 'open') console.log("✅ تم ربط بوت أحمد بنجاح!");
    });

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg || !msg.message) return;
        const from = msg.key.remoteJid;
        const sender = msg.key.participant || from;
        const text = (msg.message.conversation || msg.message.extendedTextMessage?.text || "").trim();

        if (!bank[sender]) bank[sender] = 1000;

        const reply = (txt) => sock.sendMessage(from, {
            text: txt,
            contextInfo: { forwardedNewsletterMessageInfo: { newsletterJid: channelJid, newsletterName: "قناة أحمد الرسمية" } }
        }, { quoted: msg });

        if (text === ".اوامر" || text === "بوت") {
            await reply("🤖 *بوت أحمد الرسمي (24 ساعة)*\n\n💰 *.بنك* (رصيدك)\n🎁 *.راتب* (راتبك اليومي)\n🎲 *.نرد* (رمي النرد)\n😂 *.نكتة* (نكتة عشوائية)\n📿 *.ذكر* (ذكر عشوائي)\n🔢 *1 - 1000* (أوامر مرقمة)\n✅ *.فحص* (فحص البوت)");
        } else if (text === ".فحص") {
            await reply("✅ بوت أحمد متصل وشغال 24 ساعة بنجاح!");
        } else if (text === ".بنك") {
            await reply(`💰 رصيدك الحالي: *${bank[sender]}* ريال`);
        } else if (text === ".راتب") {
            const bonus = Math.floor(Math.random() * 500) + 200;
            bank[sender] += bonus;
            await reply(`🎁 استلمت *${bonus}* ريال! رصيدك الآن: *${bank[sender]}*`);
        } else if (text === ".نرد") {
            await reply(`🎲 ظهر لك الرقم: *${Math.floor(Math.random() * 6) + 1}*`);
        } else if (text === ".نكتة") {
            const jokes = ["مرة واحد بخيل حلم إنه وزع فلوس، صحي من النوم قال: أعوذ بالله من الكوابيس!", "واحد سأل صاحبه: ليش تشرب القهوة بدون سكر؟ قال: عشان مرارتها تنسيني مرارة الحياة!"];
            await reply("😂 " + jokes[Math.floor(Math.random() * jokes.length)]);
        } else if (text === ".ذكر") {
            const azkar = ["سبحان الله وبحمده، سبحان الله العظيم 📿", "أستغفر الله العظيم وأتوب إليه 🤍", "اللهم صلِّ وسلم على نبينا محمد ﷺ"];
            await reply(azkar[Math.floor(Math.random() * azkar.length)]);
        } else if (!isNaN(text) && Number(text) >= 1 && Number(text) <= 1000) {
            await reply(`🔢 تم تنفيذ الأمر المرقم (*#${text}*) بنجاح! رصيدك: ${bank[sender]}`);
        }
    });
}

startAhmedBot();
