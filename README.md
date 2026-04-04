# 📸 ProPortrait AI - Instant Professional Headshots

![ProPortrait AI Banner](./public/banner.png)

ProPortrait AI is a Minimum Viable Product (MVP) web application designed to solve a high-urgency problem: generating a professional, passport-style headshot instantly from a single casual photo. Using zero-shot identity preservation AI models, it maps facial features from everyday selfies onto professional attire and studio backgrounds in seconds.

## ✨ Core Features

* **Single-Image AI Generation:** No need to upload multiple angles or train custom models. A single casual selfie is all it takes.
* **Smart Image Upload:** Built-in drag-and-drop interface with client-side image compression to optimize speed and API payload limits.
* **Real-time Processing UI:** Dynamic, cycling loading states keep users engaged while the AI processes the portrait.
* **Cost-Saving Mock Mode:** A built-in developer mode that simulates AI generation to let you build and test the UI without spending Replicate API credits.
* **Customizable Styles:** Users can select between Corporate Suit, Smart Casual, or Standard Passport configurations.

## 🛠️ Tech Stack

* **Frontend:** Next.js 14+ (App Router), React, TypeScript
* **Styling & UI:** Tailwind CSS, Shadcn UI, Radix UI, Lucide Icons
* **Image Handling:** `react-dropzone`, `browser-image-compression`
* **AI Integration:** Replicate Node.js SDK (InstantID / Flux.1 + PuLID)
* **Architecture:** Serverless API Routes


## 👨‍💻 About the Developer

As a BCA graduate with a foundation in MERN stack web development, I am passionate about the intersection of code and visual media. With deep interests in photography, video shooting, and editing, building tools that solve real-world visual problems is a natural progression. ProPortrait AI is my venture into building scalable SaaS products that bring professional-grade imagery to everyone.

## 📄 License
This project is licensed under the MIT License.