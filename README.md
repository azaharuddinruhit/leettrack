# LeetTrack

A beautiful, modern, and automated dashboard to track your LeetCode journey.

## Overview

LeetTrack is a modern React application built with Vite and Chakra UI that seamlessly tracks the LeetCode problems you have solved. Gone are the days of manual data entry—simply input a LeetCode question number, and LeetTrack will automatically fetch the problem's title, difficulty, category, and a direct URL link using the LeetCode GraphQL API.

All progress is stored directly in your browser's local storage, ensuring your data remains private, fast, and constantly available.

## Features

- **Automated Data Fetching**: Input a problem number and let the app pull the title, difficulty, topic tags, and link directly from LeetCode.
- **Premium Design**: Experience a gorgeous, responsive interface featuring dynamic glassmorphism effects, a polished dark/light mode toggle, and beautiful glowing background layers.
- **Stats Dashboard**: Quickly visualize your progress with top-level stats tracking your Total, Easy, Medium, and Hard solved problems.
- **Advanced Filtering & Search**: Cleanly filter your solved problems by Difficulty or Category, and instantly keyword search across problem titles.
- **Sorting & Pagination**: Built-in table view supports pagination and multi-field sorting (by Title, Difficulty, Category, and Date Added).

## Tech Stack

- **Framework**: React 19 + Vite
- **Language**: TypeScript
- **Styling & UI**: Chakra UI, Emotion
- **Icons**: Lucide React, React Icons
- **Data Integration**: LeetCode GraphQL API via custom endpoint

## Getting Started

### Prerequisites
Make sure you have Node.js installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd leetcode-progress-tracker
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000` (or the port specified in your terminal) to view the application.

## Usage

- **Add a Problem**: Enter a LeetCode question number (e.g., `1`) into the "Add Problem" input field and click "Add". Wait a moment for the data to fetch and appear in your table.
- **Sort Data**: Click on any column header in the table to toggle the sort order.
- **Filter/Search**: Use the search bar and dropdown menus above the table to quickly narrow down your list.
- **Delete**: Hover over a row and click the trash icon to remove a problem you no longer want to track.

## License

This project is open-source and free to use.
