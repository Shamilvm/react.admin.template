export type EmojiCategory = "smileys" | "people" | "nature" | "food" | "activities" | "objects" | "symbols";

const list = (s: string) => s.split(" ");

export const EMOJI_CATEGORIES: Record<EmojiCategory, string[]> = {
  smileys: list("😀 😃 😄 😁 😆 😅 🤣 😂 🙂 🙃 😉 😊 😇 🥰 😍 🤩 😘 😋 😛 😜 🤪 🤗 🤭 🤔 🤐 😐 😏 😒 🙄 😬 😌 😴 🥳 😎 🤓 😮 😱 😭 😤 🤯"),
  people: list("👋 🤚 ✋ 🖖 👌 🤌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 👍 👎 ✊ 👊 👏 🙌 👐 🤲 🙏 💪 🧠 👀 👶 🧑 👩 👨 🧓 👩‍💻 👨‍💻 🧑‍🎨 💃 🕺"),
  nature: list("🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦄 🐝 🦋 🌸 🌼 🌻 🌵 🌲 🍀 🍁 🌈 ☀️ 🌙 ⭐ 🔥 🌊 ❄️"),
  food: list("🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥥 🥑 🍅 🥕 🌽 🥐 🍞 🧀 🍳 🥞 🍔 🍟 🍕 🌮 🌯 🍣 🍜 🍩 🍪 🎂 ☕ 🍵"),
  activities: list("⚽ 🏀 🏈 ⚾ 🎾 🏐 🏉 🎱 🏓 🏸 🥊 🏋️ 🚴 🏊 🧗 🏄 ⛷️ 🏆 🥇 🎯 🎮 🎲 🧩 🎨 🎬 🎤 🎧 🎸 🎹 🥁 🎉 🎊 🎈 🎁 🪩"),
  objects: list("⌚ 📱 💻 ⌨️ 🖥️ 🖨️ 🖱️ 💾 📷 🎥 📺 📻 ⏰ 🔋 💡 🔦 📚 📖 📝 ✏️ 📌 📎 ✂️ 📦 📫 🔒 🔑 🔨 🧰 🧲 💰 💳 💎 🚀 ✈️ 🚗"),
  symbols: list("❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 ❣️ 💕 💯 ✅ ☑️ ✔️ ❌ ⭕ ❗ ❓ ⚠️ 🚫 ♻️ ✨ 💫 💥 💤 🔔 🎵 ➕ ➖ ➗ 💲 🆗 🆕 🔝 🔴 🟢"),
};

export const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
