HABITFLOW - DAILY HABIT TRACKER
Web Technology Lab Project

PROJECT PAGES
1. index.html       - Dashboard and daily summary
2. habits.html      - View, complete and delete habits
3. add-habit.html   - Add habits with form validation
4. progress.html    - Weekly progress chart and statistics
5. about.html       - Project information and XML data display

PROJECT FILES
- css/style.css     - External stylesheet, Flexbox and responsive layout
- js/script.js      - JavaScript, DOM manipulation and LocalStorage
- xml/habits.xml    - Structured XML project information and sample habits

HOW TO RUN
1. Extract the ZIP file.
2. Open the Daily-Habit-Tracker folder in Visual Studio Code.
3. Run index.html using the Live Server extension.
   A local web server is recommended because the About page loads xml/habits.xml using fetch().
4. Use the navigation menu to visit all five pages.
5. Add a habit, mark it complete, refresh the browser and check that it remains saved.

FUNCTIONAL FEATURES
- Add habits with name, category, icon and optional description.
- Form validation: required name, minimum length and duplicate-name check.
- Mark habits complete/incomplete for the current date.
- Delete habits after confirmation.
- Calculate daily completion percentage and weekly activity.
- Persist data using browser LocalStorage.
- Load and parse the structured XML file on the About page.

LOCALSTORAGE
Key: habitFlowData_v1
Data is stored in the current browser on the current device. Clearing browser site data may remove it.

BEFORE SUBMISSION
- Replace/complete your name, enrollment number, section and other details on your own project front page/report if required by your teacher.
- Capture screenshots of all five pages after adding sample habits.
- Put a figure caption below each screenshot in your report.
- Upload the complete source folder to your GitHub repository.
