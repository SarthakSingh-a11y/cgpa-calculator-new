document.addEventListener('DOMContentLoaded', () => {
    const calculateBtn = document.getElementById('calculateBtn');
    const resetBtn = document.getElementById('resetBtn');
    const summaryCard = document.getElementById('summaryCard');
    const errorMsg = document.getElementById('error-msg');

    // Select inputs
    const internalInputs = document.querySelectorAll('.input-internal');
    const externalInputs = document.querySelectorAll('.input-external');
    const fullInputs = document.querySelectorAll('.input-marks-full');

    // Add event listeners to all inputs
    const allInputs = [...internalInputs, ...externalInputs, ...fullInputs];

    calculateBtn.addEventListener('click', calculateResult);
    resetBtn.addEventListener('click', resetForm);

    allInputs.forEach(input => {
        input.addEventListener('input', (e) => {
            const row = e.target.closest('tr');
            updateRowTotalAndGrade(row);
            summaryCard.classList.add('hidden'); // Hide old results
        });
    });

    function getGradeDetails(marks) {
        if (marks >= 90) return { point: 10, grade: 'O', class: 'grade-O' };
        if (marks >= 80) return { point: 9, grade: 'A+', class: 'grade-AP' };
        if (marks >= 70) return { point: 8, grade: 'A', class: 'grade-A' };
        if (marks >= 60) return { point: 7, grade: 'B+', class: 'grade-BP' };
        if (marks >= 50) return { point: 6, grade: 'B', class: 'grade-B' };
        if (marks >= 40) return { point: 5, grade: 'C', class: 'grade-C' };
        return { point: 0, grade: 'F', class: 'grade-F' }; // < 40
    }

    function updateRowTotalAndGrade(row) {
        const totalCell = row.querySelector('.total-cell');
        const gradeCell = row.querySelector('.grade-cell');

        let totalMarks = 0;
        let isValid = true;

        // Check if this is the special "English" row (or any row with class special-row)
        if (row.classList.contains('special-row')) {
            const fullInput = row.querySelector('.input-marks-full');
            const val = parseFloat(fullInput.value);

            if (isNaN(val) || val === '') {
                totalCell.textContent = '-';
                gradeCell.textContent = '-';
                gradeCell.className = 'grade-cell';
                fullInput.style.borderColor = 'var(--border-color)';
                return;
            }

            if (val < 0 || val > 100) {
                fullInput.style.borderColor = 'var(--error-color)';
                totalCell.textContent = '!';
                gradeCell.textContent = '!';
                return;
            } else {
                fullInput.style.borderColor = 'var(--border-color)';
                totalMarks = val;
            }

        } else {
            // Standard rows with Internal + External
            const internalInput = row.querySelector('.input-internal');
            const externalInput = row.querySelector('.input-external');

            const intVal = parseFloat(internalInput.value);
            const extVal = parseFloat(externalInput.value);

            // Allow empty temporarily while typing
            if ((isNaN(intVal) && internalInput.value === '') && (isNaN(extVal) && externalInput.value === '')) {
                totalCell.textContent = '-';
                gradeCell.textContent = '-';
                gradeCell.className = 'grade-cell';
                return;
            }

            const safeInt = isNaN(intVal) ? 0 : intVal;
            const safeExt = isNaN(extVal) ? 0 : extVal;

            // Validate Internal
            if (safeInt < 0 || safeInt > 40) {
                internalInput.style.borderColor = 'var(--error-color)';
                isValid = false;
            } else {
                internalInput.style.borderColor = 'var(--border-color)';
            }

            // Validate External
            if (safeExt < 0 || safeExt > 60) {
                externalInput.style.borderColor = 'var(--error-color)';
                isValid = false;
            } else {
                externalInput.style.borderColor = 'var(--border-color)';
            }

            if (!isValid) {
                totalCell.textContent = '!';
                gradeCell.textContent = '!';
                return;
            }

            totalMarks = safeInt + safeExt;
        }

        // Display Total
        totalCell.textContent = totalMarks;

        // Display Grade
        const details = getGradeDetails(totalMarks);
        gradeCell.textContent = details.grade;
        gradeCell.className = 'grade-cell ' + details.class;
    }

    function calculateResult() {
        const rows = document.querySelectorAll('.subject-row');
        let totalCredits = 0;
        let weightedSum = 0;
        let hasError = false;

        rows.forEach(row => {
            const creditsSelect = row.querySelector('.input-credits');
            const credits = parseInt(creditsSelect.value);
            let marks = 0;

            if (row.classList.contains('special-row')) {
                const val = parseFloat(row.querySelector('.input-marks-full').value);
                if (isNaN(val) || val < 0 || val > 100) {
                    hasError = true;
                    row.querySelector('.input-marks-full').style.borderColor = 'var(--error-color)';
                }
                marks = val;
            } else {
                const intVal = parseFloat(row.querySelector('.input-internal').value);
                const extVal = parseFloat(row.querySelector('.input-external').value);

                if (isNaN(intVal) || intVal < 0 || intVal > 40) { hasError = true; }
                if (isNaN(extVal) || extVal < 0 || extVal > 60) { hasError = true; }

                marks = (isNaN(intVal) ? 0 : intVal) + (isNaN(extVal) ? 0 : extVal);
            }

            if (!hasError) {
                const { point } = getGradeDetails(marks);
                weightedSum += (point * credits);
                totalCredits += credits;
            }
        });

        if (hasError) {
            errorMsg.classList.remove('hidden');
            summaryCard.classList.add('hidden');
            return;
        } else {
            errorMsg.classList.add('hidden');
        }

        const cgpa = totalCredits === 0 ? 0 : (weightedSum / totalCredits);
        displaySummary(cgpa, totalCredits, weightedSum);
    }

    function displaySummary(cgpa, credits, points) {
        const cgpaEl = document.getElementById('finalCGPA');
        const creditsEl = document.getElementById('totalCredits');
        const pointsEl = document.getElementById('totalPoints');
        const percentEl = document.getElementById('percentageEquiv');
        const statusEl = document.getElementById('performanceStatus');

        cgpaEl.textContent = cgpa.toFixed(2);
        creditsEl.textContent = credits;
        pointsEl.textContent = points;

        percentEl.textContent = (cgpa * 9.5).toFixed(1) + '%';

        let statusText = '';
        let statusClass = '';

        if (cgpa >= 9.0) { statusText = 'Outstanding Performance'; statusClass = 'status-excellent'; }
        else if (cgpa >= 8.0) { statusText = 'Excellent Performance'; statusClass = 'status-excellent'; }
        else if (cgpa >= 7.0) { statusText = 'Good Performance'; statusClass = 'status-good'; }
        else if (cgpa >= 5.0) { statusText = 'Average Performance'; statusClass = 'status-average'; }
        else { statusText = 'Needs Improvement'; statusClass = 'status-poor'; }

        statusEl.textContent = statusText;
        statusEl.className = 'status-badge ' + statusClass;

        summaryCard.classList.remove('hidden');
        summaryCard.scrollIntoView({ behavior: 'smooth' });
    }

    function resetForm() {
        const rows = document.querySelectorAll('.subject-row');
        rows.forEach(row => {
            const gradeCell = row.querySelector('.grade-cell');
            const totalCell = row.querySelector('.total-cell');

            if (row.classList.contains('special-row')) {
                const input = row.querySelector('.input-marks-full');
                input.value = '';
                input.style.borderColor = 'var(--border-color)';
            } else {
                const intInput = row.querySelector('.input-internal');
                const extInput = row.querySelector('.input-external');
                intInput.value = '';
                extInput.value = '';
                intInput.style.borderColor = 'var(--border-color)';
                extInput.style.borderColor = 'var(--border-color)';
            }

            // Reset selects to default
            // row.querySelector('.input-credits').value = '4'; // Or whatever logic you prefer

            gradeCell.textContent = '-';
            gradeCell.className = 'grade-cell';
            totalCell.textContent = '-';
        });
        summaryCard.classList.add('hidden');
        errorMsg.classList.add('hidden');
    }
});
