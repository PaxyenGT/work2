(function() {
    // Правильные ответы
    const correctAnswers = {
        q1: "a",               
        q2: "css",             
        q3: ["php", "python", "ruby"],   
        q4: "POST",            
        q5: "src",             
        q6: "color"            
    };

    // Тексты вопросов для отображения в отчёте
    const questionsText = {
        q1: "1. Тег для гиперссылки",
        q2: "2. Язык стилей",
        q3: "3. Серверные языки (выберите все верные)",
        q4: "4. HTTP-метод отправки формы",
        q5: "5. Атрибут пути изображения (<img>)",
        q6: "6. CSS-свойство цвета текста"
    };

    // Нормализация строки: удаляем пробелы, приводим к нижнему регистру
    function normalizeString(str) {
        return str.trim().toLowerCase();
    }

    // Проверка checkbox (множественный выбор)
    function isCheckboxCorrect(selectedValues, correctArray) {
        if (!selectedValues || selectedValues.length !== correctArray.length) return false;
        const sortedSelected = [...selectedValues].sort();
        const sortedCorrect = [...correctArray].sort();
        return JSON.stringify(sortedSelected) === JSON.stringify(sortedCorrect);
    }

    // Функция сброса теста (очистка формы и возврат кнопки)
    function resetTest(button, resultBlock) {
        // Очистить все текстовые поля и textarea
        const textInputs = document.querySelectorAll('input[type="text"], textarea');
        textInputs.forEach(input => input.value = '');

        // Снять выделение с radio
        const radioButtons = document.querySelectorAll('input[type="radio"]');
        radioButtons.forEach(radio => radio.checked = false);

        // Снять выделение с checkbox
        const checkboxes = document.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(cb => cb.checked = false);

        // Сбросить select на первый вариант
        const select = document.querySelector('select');
        if (select) select.selectedIndex = 0;

        // Скрыть блок результатов
        resultBlock.style.display = 'none';
        resultBlock.innerHTML = '';


        button.textContent = 'ПРОВЕРИТЬ ТЕСТ';

        const oldHandler = button._clickHandler;
        if (oldHandler) {
            button.removeEventListener('click', oldHandler);
        }
        const checkHandler = createCheckHandler(button, resultBlock);
        button.addEventListener('click', checkHandler);
        button._clickHandler = checkHandler;


        const firstCard = document.querySelector('.question-card');
        if (firstCard) {
            firstCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }


    function createCheckHandler(button, resultBlock) {
        return function checkTest() {
            // Сбор ответов пользователя
            const q1Input = document.querySelector('input[name="q1"]');
            const userQ1 = normalizeString(q1Input.value);

            const radioSelected = document.querySelector('input[name="q2"]:checked');
            const userQ2 = radioSelected ? radioSelected.value : "";

            const checkedCheckboxes = document.querySelectorAll('input[name="q3"]:checked');
            const userQ3 = Array.from(checkedCheckboxes).map(cb => cb.value);

            const q4Select = document.querySelector('select[name="q4"]');
            const userQ4 = q4Select.value;

            const q5Textarea = document.querySelector('textarea[name="q5"]');
            const userQ5 = normalizeString(q5Textarea.value);

            const q6Input = document.querySelector('input[name="q6"]');
            const userQ6 = normalizeString(q6Input.value);

            // Массив с результатами проверки
            const results = [
                { id: "q1", user: userQ1, correct: correctAnswers.q1, text: questionsText.q1, isCorrect: false },
                { id: "q2", user: userQ2, correct: correctAnswers.q2, text: questionsText.q2, isCorrect: false },
                { id: "q3", user: userQ3, correct: correctAnswers.q3, text: questionsText.q3, isCorrect: false },
                { id: "q4", user: userQ4, correct: correctAnswers.q4, text: questionsText.q4, isCorrect: false },
                { id: "q5", user: userQ5, correct: correctAnswers.q5, text: questionsText.q5, isCorrect: false },
                { id: "q6", user: userQ6, correct: correctAnswers.q6, text: questionsText.q6, isCorrect: false }
            ];

            // Проверка каждого вопроса
            results[0].isCorrect = (results[0].user === correctAnswers.q1);
            results[1].isCorrect = (results[1].user === correctAnswers.q2);
            results[2].isCorrect = isCheckboxCorrect(results[2].user, correctAnswers.q3);
            results[3].isCorrect = (results[3].user === correctAnswers.q4);
            results[4].isCorrect = (results[4].user === correctAnswers.q5);
            results[5].isCorrect = (results[5].user === correctAnswers.q6);

            const correctCount = results.filter(r => r.isCorrect).length;
            const totalQuestions = results.length;
            const wrongList = results.filter(r => !r.isCorrect);

            // Формирование вывода неправильных ответов
            let wrongHtml = '';
            if (wrongList.length === 0) {
                wrongHtml = '<p style="color: #2b6e3e; background:#e6f7e6; padding: 15px; border-radius: 20px;"> Поздравляем! Все ответы верные. Отлично знаете основы веб-программирования!</p>';
            } else {
                wrongHtml = '<h3> Неправильные ответы:</h3>';
                wrongList.forEach(item => {
                    let userAnswerStr = '';
                    if (item.id === 'q3') {
                        userAnswerStr = Array.isArray(item.user) && item.user.length ? item.user.join(', ') : 'ничего не выбрано';
                        const correctStr = Array.isArray(item.correct) ? item.correct.join(', ') : item.correct;
                        wrongHtml += `
                            <div class="wrong-item">
                                <strong>${item.text}</strong><br>
                                Ваш ответ: ${userAnswerStr}<br>
                                Правильный ответ: ${correctStr}
                            </div>
                        `;
                    } else {
                        const userVal = (item.user === '' || item.user === null) ? '(не указан)' : item.user;
                        wrongHtml += `
                            <div class="wrong-item">
                                <strong>${item.text}</strong><br>
                                Ваш ответ: ${userVal}<br>
                                Правильный ответ: ${item.correct}
                            </div>
                        `;
                    }
                });
            }

            const resultHtml = `
                <div class="result-stats">
                    <span class="correct-count">Правильных ответов: ${correctCount} из ${totalQuestions} (${Math.round(correctCount/totalQuestions*100)}%)</span>
                </div>
                <div class="wrong-answers">
                    ${wrongHtml}
                </div>
                <hr>
                <p style="margin: 10px 0 0 0; font-size:0.9rem; text-align:center;"> Повторите материал и попробуйте снова!</p>
            `;

            resultBlock.innerHTML = resultHtml;
            resultBlock.style.display = 'block';
            resultBlock.scrollIntoView({ behavior: 'smooth', block: 'start' });

            // Замена кнопки: текст и обработчик на сброс
            button.textContent = 'ПРОЙТИ ЗАНОВО';
            // Удаляем текущий обработчик (проверки)
            button.removeEventListener('click', checkTest);
            // Создаём обработчик сброса
            const resetHandler = function() {
                resetTest(button, resultBlock);
            };
            button.addEventListener('click', resetHandler);
            button._clickHandler = resetHandler;
        };
    }

 
    const actionBtn = document.getElementById('actionBtn');
    const resultBlock = document.getElementById('resultBlock');

    // Начальный обработчик (проверка)
    const initialHandler = createCheckHandler(actionBtn, resultBlock);
    actionBtn.addEventListener('click', initialHandler);
    actionBtn._clickHandler = initialHandler;
})();