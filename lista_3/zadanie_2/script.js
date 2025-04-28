const body = document.body;
        const canvas = document.getElementById('puzzleCanvas');
        const rightMenu = document.querySelector('.right-menu');
        const infoDiv = document.getElementById('info');
        const rowsSelect = document.getElementById('rowsSelect');
        const colsSelect = document.getElementById('colsSelect');
        const imageSelect = document.getElementById('imageSelect');
        const newGameButton = document.getElementById('newGameButton');
        const mixButton = document.getElementById('mixButton');
        const resetButton = document.getElementById('resetButton');
        const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');

        let image = new Image();
        let tmpImageSrc = 'images/Colosseum-Rome.jpg';
        let imageScr = 'images/Colosseum-Rome.jpg';
        let tmpRows = 3;
        let tmpCols = 3;
        let gridSize = 3;
        let numRows = 3;
        let numCols = 3;
        let pieces = [];
        let emptyTileIndex;
        let pieceWidth;
        let pieceHeight;

        const GAME_STATE_KEY = 'puzzleGameState';

        function saveGameState() {
            const state = {
                imageSrc: image.src,
                numRows: numRows,
                numCols: numCols,
                pieces: pieces.map(p => ({ ...p })),
                emptyTileIndex: emptyTileIndex
            };
            localStorage.setItem(GAME_STATE_KEY, JSON.stringify(state));
        }

        function loadGameState() {
            const storedState = localStorage.getItem(GAME_STATE_KEY);
            if (storedState) {
                const state = JSON.parse(storedState);
                imageSrc = state.imageSrc;
                numRows = state.numRows;
                numCols = state.numCols;
                pieces = state.pieces.map(p => ({ ...p }));
                emptyTileIndex = state.emptyTileIndex;
                gridSize = numRows * numCols;
                return true;
            }
            return false;
        }

        function getImageFromMemory() {
            const storedState = localStorage.getItem(GAME_STATE_KEY);
            if (storedState) {
                try {
                    const state = JSON.parse(storedState);
                    return state.imageSrc;
                } catch (error) {
                    console.error("Błąd podczas parsowania zapisanego stanu gry:", error);
                    return null;
                }
            }
            return null;
        }

        image.onload = function () {
            if (!loadGameState()) {
                initializePuzzle();
            }
            resizeCanvas();
            drawPuzzle();
            updateInfo();
            saveGameState();
        };
        const zapisaneSrc = getImageFromMemory();
        if (zapisaneSrc) {
            imageScr = zapisaneSrc;
        }
        image.src = imageScr;

        rowsSelect.addEventListener('change', function () {
            tmpRows = parseInt(this.value);
        });

        colsSelect.addEventListener('change', function () {
            tmpCols = parseInt(this.value);
        });

        imageSelect.addEventListener('change', function () {
            tmpImageSrc = this.value;
        });

        newGameButton.addEventListener('click', function () {
            numRows = tmpRows;
            numCols = tmpCols;
            imageScr = tmpImageSrc;
            image.src = tmpImageSrc;
            gridSize = numRows * numCols;
            resizeCanvas();
            initializePuzzle();
            drawPuzzle();
            updateInfo();
            saveGameState();
        });

        mixButton.addEventListener('click', mixPuzzle);

        resetButton.addEventListener('click', function () {
            localStorage.removeItem(GAME_STATE_KEY);
            numRows = 3;
            numCols = 3;
            imageScr = 'images/Colosseum-Rome.jpg';
            image.src = 'images/Colosseum-Rome.jpg';
            gridSize = numRows * numCols;
            resizeCanvas();
            initializePuzzle();
            drawPuzzle();
            updateInfo();
            saveGameState();
        });

        function resizeCanvas() {
            const availableWidth = window.innerWidth - (window.innerWidth < 900 ? 40 : rightMenu.offsetWidth + 40); // Uwzględniamy margines dla przycisku na mobile
            const availableHeight = window.innerHeight - 40;
            const imageAspectRatio = image.width / image.height;

            let newCanvasWidth = Math.min(availableWidth, availableHeight * imageAspectRatio);
            let newCanvasHeight = newCanvasWidth / imageAspectRatio;

            if (newCanvasHeight > availableHeight) {
                newCanvasHeight = availableHeight;
                newCanvasWidth = newCanvasHeight * imageAspectRatio;
            }

            canvas.width = newCanvasWidth;
            canvas.height = newCanvasHeight;

            pieceWidth = canvas.width / numCols;
            pieceHeight = canvas.height / numRows;
            drawPuzzle();
        }

        function initializePuzzle() {
            pieces = [];
            for (let i = 0; i < numRows * numCols; i++) {
                const row = Math.floor(i / numCols);
                const col = i % numCols;
                pieces.push({
                    index: i,
                    targetIndex: i,
                    row: row,
                    col: col,
                    x: col * pieceWidth,
                    y: row * pieceHeight,
                    isEmpty: false,
                    isHovered: false
                });
            }
            emptyTileIndex = 0;
            pieces[0].isEmpty = true;
        }

        function drawPuzzle() {
            ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < pieces.length; i++) {
                const piece = pieces[i];
                const drawX = piece.col * pieceWidth;
                const drawY = piece.row * pieceHeight;
                if (!piece.isEmpty) {
                    const sourceX = piece.index % numCols * (image.width / numCols);
                    const sourceY = Math.floor(piece.index / numCols) * (image.height / numRows);
                    ctx.drawImage(image, sourceX, sourceY, image.width / numCols, image.height / numRows, drawX, drawY, pieceWidth, pieceHeight);
                } else {
                    ctx.fillStyle = 'darkgrey';
                    ctx.fillRect(drawX, drawY, pieceWidth, pieceHeight);
                }
                ctx.strokeStyle = '#ccc';
                ctx.strokeRect(drawX, drawY, pieceWidth, pieceHeight);

                if (!piece.isEmpty && piece.isHovered) {
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
                    ctx.fillRect(drawX, drawY, pieceWidth, pieceHeight);
                }
            }
        }

        function getMousePos(canvas, evt) {
            const rect = canvas.getBoundingClientRect();
            return {
                x: evt.clientX - rect.left,
                y: evt.clientY - rect.top
            };
        }

        function findClickedPiece(mouseX, mouseY) {
            for (let i = 0; i < pieces.length; i++) {
                const piece = pieces[i];
                const drawX = piece.col * pieceWidth;
                const drawY = piece.row * pieceHeight;
                if (mouseX >= drawX && mouseX < drawX + pieceWidth &&
                    mouseY >= drawY && mouseY < drawY + pieceHeight) {
                    return i;
                }
            }
            return -1;
        }

        function swapPieces(index1, index2) {
            const temp = { ...pieces[index1] };
            pieces[index1] = { ...pieces[index2] };
            pieces[index2] = temp;
        }

        function isAdjacent(index1, index2) {
            const row1 = pieces[index1].row;
            const col1 = pieces[index1].col;
            const row2 = pieces[index2].row;
            const col2 = pieces[index2].col;

            return (Math.abs(row1 - row2) + Math.abs(col1 - col2) === 1);
        }

        function getAdjacentIndices(emptyIndex) {
            const row = pieces[emptyIndex].row;
            const col = pieces[emptyIndex].col;
            const adjacentIndices = [];

            if (row > 0) {
                adjacentIndices.push(pieces.findIndex(p => p.row === row - 1 && p.col === col));
            }
            if (row < numRows - 1) {
                adjacentIndices.push(pieces.findIndex(p => p.row === row + 1 && p.col === col));
            }
            if (col > 0) {
                adjacentIndices.push(pieces.findIndex(p => p.row === row && p.col === col - 1));
            }
            if (col < numCols - 1) {
                adjacentIndices.push(pieces.findIndex(p => p.row === row && p.col === col + 1));
            }

            return adjacentIndices;
        }

        function updateInfo() {
            const emptyPiece = pieces[emptyTileIndex];
            const adjacentIndices = getAdjacentIndices(emptyTileIndex);
            infoDiv.innerHTML = `Blank = (${emptyPiece.row + 1}; ${emptyPiece.col + 1}) <br> Neighbors = {${adjacentIndices.map(index => pieces[index] ? pieces[index].index + 1 : 'brak').join(', ')}}`;
        }

        function checkWin() {
            for (let i = 0; i < pieces.length; i++) {
                const expectedIndex = pieces[i].row * numCols + pieces[i].col;
                if (pieces[i].index !== expectedIndex && !pieces[i].isEmpty) {
                    return false;
                }
            }
            alert('Gratulacje! Ułożyłeś układankę!');
            return true;
        }

        canvas.addEventListener('mousemove', function (evt) {
            const mousePos = getMousePos(canvas, evt);
            const newHoveredIndex = findClickedPiece(mousePos.x, mousePos.y);

            pieces.forEach(piece => piece.isHovered = false);

            if (newHoveredIndex !== -1 && isAdjacent(newHoveredIndex, emptyTileIndex)) {
                pieces[newHoveredIndex].isHovered = true;
                canvas.style.cursor = 'pointer';
            } else {
                canvas.style.cursor = 'default';
            }

            drawPuzzle();
        });

        canvas.addEventListener('mouseleave', function () {
            pieces.forEach(piece => piece.isHovered = false);
            drawPuzzle();
            canvas.style.cursor = 'default';
        });

        canvas.addEventListener('click', function (evt) {
            const mousePos = getMousePos(canvas, evt);
            const clickedIndex = findClickedPiece(mousePos.x, mousePos.y);

            if (clickedIndex !== -1 && isAdjacent(clickedIndex, emptyTileIndex)) {
                const emptyRow = pieces[emptyTileIndex].row;
                const emptyCol = pieces[emptyTileIndex].col;

                pieces[emptyTileIndex].row = pieces[clickedIndex].row;
                pieces[emptyTileIndex].col = pieces[clickedIndex].col;

                pieces[clickedIndex].row = emptyRow;
                pieces[clickedIndex].col = emptyCol;

                emptyTileIndex = pieces.findIndex(p => p.isEmpty);

                drawPuzzle();
                updateInfo();
                checkWin();
                saveGameState();
            }
        });

        window.addEventListener('resize', resizeCanvas);

        function mixPuzzle() {
            for (let i = 0; i < 100; i++) {
                const adjacentIndices = getAdjacentIndices(emptyTileIndex);
                if (adjacentIndices.length > 0) {
                    const randomIndex = Math.floor(Math.random() * adjacentIndices.length);
                    const swapIndex = adjacentIndices[randomIndex];

                    const emptyRow = pieces[emptyTileIndex].row;
                    const emptyCol = pieces[emptyTileIndex].col;

                    pieces[emptyTileIndex].row = pieces[swapIndex].row;
                    pieces[emptyTileIndex].col = pieces[swapIndex].col;

                    pieces[swapIndex].row = emptyRow;
                    pieces[swapIndex].col = emptyCol;

                    emptyTileIndex = pieces.findIndex(p => p.isEmpty);
                }
            }
            drawPuzzle();
            updateInfo();
            checkWin();
            saveGameState();
        }

        mobileMenuToggle.addEventListener('click', function () {
            rightMenu.classList.toggle('open');
        });
