# 🥦 FreshList - Glassmorphic Grocery Planner & Budget Tracker

FreshList is a modern, offline-first grocery list application designed to simplify shopping trips, manage budgets, and track expenditures. It features a responsive React user interface built on Tailwind CSS v4 and a secure, zero-config Java Spring Boot backend with persistent database storage.

---

## ✨ Features

1. **Interactive Dashboard**: Track total items, pending counts, items purchased, and total money spent. Includes a category-wise expenditure chart breakdown.
2. **Flexible Budget Tracker**: Set shopping budgets with remaining limits calculations. The progress indicator glows amber/red to warn you when estimates approach or exceed your budget.
3. **Advanced Item Forms**: Add or edit item names, priorities (High, Medium, Low), quantities, units (kg, packet, piece), prices, categories, and custom notes.
4. **Focused Shopping Mode**: A fullscreen-friendly view showing only pending items with large interactive check circles. Checkoffs trigger a clean sliding transition before moving items to the purchased category.
5. **Sync & Offline Fallback**: The app operates offline using Local Storage fallback if the Java server is down, and synchronizes automatically upon server detection.
6. **Dark/Light Theme**: A quick-switch toggle matching your system settings.
7. **CSV & PDF Exports**: Download lists as spreadsheet files or print/save lists as receipts.
8. **Toast Alerts**: Seamless alerts for connections, sync states, and modifications.

---

## 🛠️ Tech Stack

* **Frontend**: React (Vite), Tailwind CSS v4, React Icons
* **Backend**: Java 21, Spring Boot 3 (Spring Web, Spring Data JPA)
* **Database**: H2 Database (File-embedded, auto-creating a local folder)

---

## 📂 Project Structure

```
WED/
├── frontend/             # React Client Web App
│   ├── src/
│   │   ├── components/   # Dashboard, List, Shopping Mode, Budget, Forms, Toasts
│   │   ├── context/      # GroceryContext (Offline Sync Logic & Shared States)
│   │   ├── index.css     # Global styles & Glassmorphic Custom Utilities
│   │   └── App.jsx       # Layout shell and core routes
│   └── package.json
└── backend/              # Spring Boot Java Server
    ├── src/main/java/com/grocery/
    │   ├── model/        # GroceryItem JPA Entity
    │   ├── repository/   # JpaRepository interface
    │   ├── controller/   # CRUD & Sync API controller
    │   └── GroceryApplication.java
    ├── src/main/resources/application.properties
    └── pom.xml           # Maven Build config
```

---

## 🚀 Running the Application

* **Live Demo (Web App)**: [https://priyanshutiwari2125-cmd.github.io/Grocery-list-application/](https://priyanshutiwari2125-cmd.github.io/Grocery-list-application/) *(Operates in offline/Local Storage fallback mode if no local Java server is running)*

For local development with persistent database storage:
* **Frontend Web App**: [http://localhost:5173/](http://localhost:5173/)
* **Java Backend API**: [http://localhost:8080/api/grocery](http://localhost:8080/api/grocery)
* **H2 Database Console**: [http://localhost:8080/h2-console](http://localhost:8080/h2-console) (JDBC URL: `jdbc:h2:file:./data/grocerydb`, Username: `sa`, Password: `password`)


### To run them again manually:

#### 1. Start the Java Backend
Open a terminal in the `backend/` directory and execute:
```bash
# If using the portable Maven downloaded in workspace:
..\tools\apache-maven-3.9.6\bin\mvn spring-boot:run
```

#### 2. Start the React Frontend
Open a terminal in the `frontend/` directory and execute:
```bash
npm install
npm run dev
```
Vite will host the web application at `http://localhost:5173/`.
