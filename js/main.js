
class Student {
    #name;
    #grade1;
    #grade2;
    #grade3;
    #attendance;

    constructor(name, grade1, grade2, grade3, attendance) {
        if (!name || typeof name !== "string" || name.trim() === "") {
            throw new Error("من فضلك اكتبي اسم الطالب.");
        }

        this.#name = name.trim();
        this.grade1 = grade1;
        this.grade2 = grade2;
        this.grade3 = grade3;
        this.attendance = attendance;
    }

    validateValue(value, fieldName) {
        const number = Number(value);

        if (value === "" || !Number.isFinite(number) || number < 0 || number > 100) {
            throw new Error(`${fieldName} لازم تكون رقم من 0 إلى 100.`);
        }

        return number;
    }

    set grade1(value) {
        this.#grade1 = this.validateValue(value, "درجة المادة الأولى");
    }

    set grade2(value) {
        this.#grade2 = this.validateValue(value, "درجة المادة الثانية");
    }

    set grade3(value) {
        this.#grade3 = this.validateValue(value, "درجة المادة الثالثة");
    }

    set attendance(value) {
        this.#attendance = this.validateValue(value, "نسبة الحضور");
    }

    get name() {
        return this.#name;
    }

    get grades() {
        return [this.#grade1, this.#grade2, this.#grade3];
    }

    get attendance() {
        return this.#attendance;
    }

    get average() {
        return (this.#grade1 + this.#grade2 + this.#grade3) / 3;
    }
}

let studentsList = [];

const studentName = document.getElementById("studentName");
const grade1 = document.getElementById("grade1");
const grade2 = document.getElementById("grade2");
const grade3 = document.getElementById("grade3");
const attendance = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const clearFormBtn = document.getElementById("clearFormBtn");
const graceBtn = document.getElementById("graceBtn");

const errorMessage = document.getElementById("errorMessage");
const successMessage = document.getElementById("successMessage");
const studentsTableBody = document.getElementById("studentsTableBody");
const emptyStudents = document.getElementById("emptyStudents");
const graceReport = document.getElementById("graceReport");

function hideMessages() {
    errorMessage.style.display = "none";
    successMessage.style.display = "none";
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
    successMessage.style.display = "none";
}

function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.style.display = "block";
    errorMessage.style.display = "none";
}

function clearForm() {
    studentName.value = "";
    grade1.value = "";
    grade2.value = "";
    grade3.value = "";
    attendance.value = "";
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function saveStudents() {
    localStorage.setItem("studentsList", JSON.stringify(
        studentsList.map(student => ({
            name: student.name,
            grades: student.grades,
            attendance: student.attendance
        }))
    ));
}

function loadStudents() {
    try {
        const savedStudents = JSON.parse(
            localStorage.getItem("studentsList") || "[]"
        );

        studentsList = savedStudents.map(student =>
            new Student(
                student.name,
                student.grades[0],
                student.grades[1],
                student.grades[2],
                student.attendance
            )
        );

        renderStudents();
    } catch (error) {
        studentsList = [];
        localStorage.removeItem("studentsList");
        renderStudents();
        showError("تعذر تحميل البيانات المحفوظة، تم بدء قائمة جديدة.");
    }
}

function renderStudents() {
    studentsTableBody.innerHTML = "";

    studentsList.forEach((student, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${escapeHTML(student.name)}</td>
            <td>${student.grades[0]}</td>
            <td>${student.grades[1]}</td>
            <td>${student.grades[2]}</td>
            <td>${student.attendance}%</td>
            <td>${student.average.toFixed(2)}</td>
        `;

        studentsTableBody.appendChild(row);
    });

    emptyStudents.style.display =
        studentsList.length === 0 ? "block" : "none";

    updateStatistics();
}

function updateStatistics() {
    const total = studentsList.length;

    const overallAverage = total === 0
        ? 0
        : studentsList.reduce((sum, student) => sum + student.average, 0) / total;

    const graceCount = studentsList.filter(student =>
        student.average >= 40 && student.average <= 49
    ).length;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("addedStudents").textContent = total;
    document.getElementById("overallAverage").textContent = overallAverage.toFixed(2);
    document.getElementById("graceStudents").textContent = graceCount;
}

addStudentBtn.addEventListener("click", function () {
    hideMessages();

    try {
        const student = new Student(
            studentName.value,
            grade1.value,
            grade2.value,
            grade3.value,
            attendance.value
        );

        studentsList.push(student);
        saveStudents();
        renderStudents();
        clearForm();
        showSuccess("تمت إضافة الطالب بنجاح.");
    } catch (error) {
        showError(error.message);
    }
});

clearFormBtn.addEventListener("click", function () {
    clearForm();
    hideMessages();
});

graceBtn.addEventListener("click", function () {
    const graceStudents = studentsList.filter(student =>
        student.average >= 40 && student.average <= 49
    );

    if (graceStudents.length === 0) {
        graceReport.innerHTML =
            '<p class="empty-state">لا يوجد طلاب مستحقون للجنة الرأفة.</p>';
        return;
    }

    const adjustedStudents = graceStudents.map(student => ({
        name: student.name,
        newAverage: student.average + 5
    }));

    const totalAdjustedAverage = adjustedStudents.reduce(
        (sum, student) => sum + student.newAverage, 0
    );

    const finalAverage = totalAdjustedAverage / adjustedStudents.length;

    graceReport.innerHTML = `
        <h5>تقرير لجنة الرأفة</h5>
        <p>عدد الطلاب المستحقين: ${adjustedStudents.length}</p>
        <ul>
            ${adjustedStudents.map(student => `
                <li>
                    ${escapeHTML(student.name)} -
                    المتوسط بعد إضافة 5 درجات:
                    ${student.newAverage.toFixed(2)}
                </li>
            `).join("")}
        </ul>
        <p><strong>متوسط درجات الطلاب بعد الرأفة:
        ${finalAverage.toFixed(2)}</strong></p>
    `;
});

document.querySelectorAll(".sidebar-link").forEach(link => {
    link.addEventListener("click", function () {
        document.querySelectorAll(".sidebar-link").forEach(item =>
            item.classList.remove("active")
        );

        this.classList.add("active");
    });
});

loadStudents();

console.log("Student Results Management System is running successfully.");
