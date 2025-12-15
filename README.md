# LeetCode Guider – AI Learning Assistant

> A Chrome extension I built as a student to make LeetCode practice more effective and learning-focused using AI-powered hints.

---

## Why I Built This

While practicing DSA on LeetCode, I often felt that jumping straight to solutions didn’t really help me improve my problem‑solving skills. I wanted something that could **guide my thinking instead of giving answers**.

So I built **LeetCode Guider** as a learning project. The goal was simple: help learners (including myself) understand _how_ to approach problems by using AI-generated hints and feedback, directly on LeetCode problem pages.

This project was also a way for me to practically learn **Chrome extensions, modern frontend tools, and AI integration**, instead of just reading about them.

---

## What the Extension Does

- Provides **step-by-step AI hints** to guide problem solving
- Avoids showing complete solutions to keep learning honest
- Works directly on LeetCode problem pages
- Shows a floating sidebar so the main coding area stays clean
- Tracks basic progress like problems solved and difficulty level

---

## Tech Stack Used

I built this project using:

- TypeScript and JavaScript
- React for building the UI
- Tailwind CSS for styling
- Chrome Extensions API (Manifest V3)
- Vite for bundling and development
- Gemini AI for generating hints and feedback

---

## How to Run It Locally

1. Clone the repository

```bash
git clone https://github.com/<your-username>/leetcode-guider.git
cd leetcode-guider
```

2. Install dependencies

```bash
npm install
# or
pnpm install
```

3. Build the extension

```bash
npm run build
```

4. Load it in Chrome

- Open `chrome://extensions/`
- Enable **Developer Mode**
- Click **Load unpacked**
- Select the `dist` folder

---

## How I Use It

1. Open any LeetCode problem
2. Start solving the problem normally
3. Open LeetCode Guider when stuck
4. Use the hints to rethink the approach
5. Paste my solution to get AI feedback on improvements

---

## What I Learned From This Project

Working on this extension helped me:

- Understand how Chrome extensions work using **Manifest V3**
- Inject content scripts into real websites
- Use service workers for background tasks
- Structure a real-world frontend project
- Integrate AI APIs responsibly
- Use Git and GitHub properly for version control

---

## Future Improvements

Some things I’d like to improve in the future:

- Better progress and analytics view
- Support for more AI models
- Cleaner UI and smoother interactions
- Smarter hints based on user skill level

---

## License

This project is licensed under the MIT License.

---

⭐ _This project is part of my learning journey and internship preparation._
