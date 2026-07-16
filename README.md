# Lead Routing System

## What is this system?
This system is a smart application form and data manager designed to automatically route incoming "Leads" (student applications) to the correct Local Committee (LC) based on the college they attend. 

## How does it work?
1. **The Form**: A student visits the website and fills out the application form.
2. **The Brain**: When the student enters their college name, the system checks its internal list to see which territory (Local Committee) that college belongs to.
3. **The Database**: The submission is securely saved. If the college is recognized, the lead is immediately assigned to the correct Local Committee. If the college is new or not recognized, it is assigned as **"Unmapped"** so the lead is never lost.
4. **The Admin Panel**: Your team can log into a private, easy-to-use dashboard to view all submissions and manage the college lists.

## What information is asked to the Leads?
When a student applies, the form asks for the following information:
- **Full Name**
- **Email Address**
- **Phone Number**
- **College Name**
- **What they are interested in** (Options: Global Volunteer, Global Talent, Global Teacher, Partnership, or Other)
- **Message** (Optional extra comments)

## What are the "LCs" and other lists?
In the admin panel, you will see a few different sections (collections):
- **Local Committees (LCs)**: These are your territories or branch locations. The system comes pre-loaded with LCs like **Kathmandu**, **Patan**, **Pokhara**, **KU** (Kathmandu University), and **Lumbini**. You can easily create more (like Bhaktapur) anytime!
- **Colleges**: The system has a built-in list of over 300 real colleges that are already mapped to these LCs. For example, "Pokhara University" is mapped to "Pokhara". You can add new colleges or change their LC mappings easily.
- **Submissions**: This is the inbox for all the leads. Every time someone submits the form, it shows up here.
- **Users**: This is where you can add team members who are allowed to log into the admin panel.

## What technologies are used under the hood?
Even though it's simple to use, it runs on modern web technologies:
- **Next.js & React**: The framework used to build the fast, modern website and application form.
- **Payload CMS**: The system used for the backend Admin Panel, which gives you a beautiful dashboard to view and manage data.
- **SQLite Database**: A lightweight database used to store all your colleges, LCs, and submissions securely without requiring complex external database setups.
- **Zod**: A tool used to validate the form, making sure students provide real emails and don't leave required fields empty.

## How to use the Admin Panel
To view leads, add new colleges, or create new Local Committees:
1. Go to `http://localhost:3000/admin` in your web browser.
2. Log in with your admin email and password.
3. Use the menu on the left sidebar to manage your **Submissions**, **Colleges**, or **Local Committees**!
