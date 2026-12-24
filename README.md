# Chat Colors

Color dots for your chats in the sidebar of the Claude desktop app, so you can see at a glance which chat belongs to what.

![Chat list with color dots, and the commands that set, change and remove them](how-to-use.png)

## Use

Type this in the chat you want to mark:

| Command | What it does |
| --- | --- |
| `/chat-color red` | Gives this chat a red dot |
| `/chat-color blue` | Changes the dot to blue |
| `/chat-color off` | Removes the dot |
| `/chat-color` | Lists all colors |

Colors: 🔴 red, 🟠 orange, 🟡 yellow, 🟢 green, 🔵 blue, 🟣 purple, 🟤 brown, ⚫ black, ⚪ white.

German works too: `/farbe rot`, `/farbe aus`.

Step by step, with help if something doesn't work: [INSTRUCTIONS.md](INSTRUCTIONS.md)

## Install

In the Claude desktop app: click **+** next to the prompt box, then **Plugins**, **Add marketplace**, enter `philtonL1312/chat-colors`, then **Add plugin**.

From a shell:

```
claude plugin install chat-colors --marketplace philtonL1312/chat-colors
```

Chats that are already open pick it up after you restart the app.

## Good to know

- It works in the Code tab of the Claude desktop app only, because it uses the app's own rename function.
- The dot is an emoji at the start of the chat's name. It stays there if you uninstall the mod, so remove dots with `/chat-color off` first.
- If you named a chat yourself, the app may ask before the name is changed.
- The mod reads and changes only the name of the chat you type the command in. It stores nothing and sends nothing to any server of its own.

## Author and license

Made by Phil. Free to use, change and share under the [MIT license](LICENSE).
