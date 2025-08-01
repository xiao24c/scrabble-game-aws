document.addEventListener('DOMContentLoaded', function() {
    initializeBoard();
    initializeTileRack();
    addDragDropListeners();
    document.getElementById('end-turn').addEventListener('click', endTurn);
});

const TILE_BAG = {
    'A': 9, 'B': 2, 'C': 2, 'D': 4, 'E': 12, 'F': 2, 'G': 3, 
    'H': 2, 'I': 9, 'J': 1, 'K': 1, 'L': 4, 'M': 2, 'N': 6,
    'O': 8, 'P': 2, 'Q': 1, 'R': 6, 'S': 4, 'T': 6, 'U': 4,
    'V': 2, 'W': 2, 'X': 1, 'Y': 2, 'Z': 1, '_': 2  // Blank tiles
};

let tileIdCounter = 0;

function createTile(letter) {
    const tile = document.createElement('div');
    tile.classList.add('tile');
    tile.setAttribute('draggable', true);
    tile.setAttribute('id', `tile-${letter}-${tileIdCounter++}`);
    tile.textContent = letter;
    tile.ondragstart = drag;
    return tile;
}

function convertTileBagToArray(tileBag) {
    let tileArray = [];
    for (const letter in tileBag) {
        for (let i = 0; i < tileBag[letter]; i++) {
            tileArray.push(letter);
        }
    }
    shuffleArray(tileArray); // Shuffle the tiles
    return tileArray;
}

let tileArray = convertTileBagToArray(TILE_BAG);

function drawTiles(n) {
    let tilesToDraw = Math.min(n, tileArray.length); // Draw only as many tiles as are left
    let drawnTiles = tileArray.splice(0, tilesToDraw); // Remove drawn tiles from the bag
    return drawnTiles.map(letter => createTile(letter));
}

function refillTiles() {
    const rack = document.getElementById('tile-rack');
    const currentTileCount = rack.getElementsByClassName('tile').length;
    const tilesNeeded = 7 - currentTileCount;

    // Draw new tiles
    const newTiles = drawTiles(tilesNeeded);
    newTiles.forEach(tile => {
        rack.appendChild(tile); // Append the new tile to the rack
    });
}

function initializeBoard() {
    const board = document.getElementById('game-board');
    for (let i = 0; i < 15; i++) {
        for (let j = 0; j < 15; j++) {
            const square = document.createElement('div');
            square.classList.add('board-square');
            square.setAttribute('data-x', i);
            square.setAttribute('data-y', j);

            // Assign special classes based on your board layout
            if (isDoubleWord(i, j)) square.classList.add('double-word');
            else if (isTripleWord(i, j)) square.classList.add('triple-word');
            else if (isDoubleLetter(i, j)) square.classList.add('double-letter');
            else if (isTripleLetter(i, j)) square.classList.add('triple-letter');

            square.ondragover = allowDrop;
            square.ondrop = drop;
            board.appendChild(square);
        }
    }
}

function initializeTileRack() {
    const rack = document.getElementById('tile-rack');
    const initialTiles = drawTiles(7);
    initialTiles.forEach(tile => rack.appendChild(tile));
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]]; // Swap elements
    }
}

function addDragDropListeners() {
    const tiles = document.querySelectorAll('.tile');
    tiles.forEach(tile => {
        tile.addEventListener('dragstart', drag);
    });

    const boardSquares = document.querySelectorAll('.board-square');
    boardSquares.forEach(square => {
        square.addEventListener('dragover', allowDrop);
        square.addEventListener('drop', drop);
    });
}

function drag(event) {
    console.log("Dragging tile:", event.target.id);
    event.dataTransfer.setData("text", event.target.id);
}

function allowDrop(event) {
    event.preventDefault();
}

let lastPlacedTilePosition = { x: null, y: null };
let wordDirection = null;

function drop(event) {
    event.preventDefault();
    var data = event.dataTransfer.getData("text");
    var tile = document.getElementById(data);

    console.log("Dropped tile ID:", tile.id);

    // Get the drop target, ensuring it's a board square
    var targetSquare = event.target;
    if (!targetSquare.classList.contains('board-square')) {
        targetSquare = targetSquare.closest('.board-square');
    }

    console.log("Target square coordinates:", targetSquare.getAttribute('data-x'), targetSquare.getAttribute('data-y'));

    // Check if the target square is already occupied
    if (isSquareOccupied(targetSquare)) {
        console.log("Square is occupied.");
        return;
    } else {
        console.log("Square is not occupied.");
    }

    // Append the tile to the board square
    targetSquare.appendChild(tile);

    // Handle wildcard tiles
    if (tile.textContent === '_') {
        handleWildcardTile(tile);
    }

    // Update the last placed tile position
    updateLastPlacedTilePosition(targetSquare);

    if (lastPlacedTilePosition.x !== null && lastPlacedTilePosition.y !== null) {
        if (lastPlacedTilePosition.x === parseInt(targetSquare.getAttribute('data-x'))) {
            wordDirection = 'vertical';
        } else if (lastPlacedTilePosition.y === parseInt(targetSquare.getAttribute('data-y'))) {
            wordDirection = 'horizontal';
        }
    }
}

function isSquareOccupied(square) {
    // Check if the square has any child with 'tile' class
    const occupied = square.querySelector('.tile') !== null;
    // Debugging: Log whether the square is considered occupied
    console.log("Is square occupied?", occupied);
    return occupied;
}

function returnTileToRack(tile) {
    const rack = document.getElementById('tile-rack');
    rack.appendChild(tile);
}

function handleWildcardTile(tile) {
    let chosenLetter = prompt("You placed a wildcard. Please choose a letter:");
    if (chosenLetter && chosenLetter.length === 1 && /^[a-zA-Z]$/.test(chosenLetter)) {
        tile.textContent = chosenLetter.toUpperCase();
    } else {
        console.log("Invalid letter chosen for wildcard");
        tile.textContent = '_';
    }
}

function updateLastPlacedTilePosition(square) {
    lastPlacedTilePosition.x = parseInt(square.getAttribute('data-x'));
    lastPlacedTilePosition.y = parseInt(square.getAttribute('data-y'));
}

let currentScore = 0;

const letterValues = {
    'A': 1, 'B': 3, 'C': 3, 'D': 2, 'E': 1, 'F': 4, 'G': 2, 
    'H': 4, 'I': 1, 'J': 8, 'K': 5, 'L': 1, 'M': 3, 'N': 1,
    'O': 1, 'P': 3, 'Q': 10, 'R': 1, 'S': 1, 'T': 1, 'U': 1,
    'V': 4, 'W': 4, 'X': 8, 'Y': 4, 'Z': 10
};

function calculateAndAddScore() {
    let word = getCurrentWord();
    let wordScore = 0;
    let wordMultiplier = 1;

    for (let i = 0; i < word.length; i++) {
        let char = word[i];
        let charScore = letterValues[char.toUpperCase()] || 0;

        // Get the square where the letter is placed
        let square = getSquareForLetter(i, wordDirection, lastPlacedTilePosition);

        if (square.classList.contains('double-letter')) charScore *= 2;
        if (square.classList.contains('triple-letter')) charScore *= 3;

        if (square.classList.contains('double-word')) wordMultiplier *= 2;
        if (square.classList.contains('triple-word')) wordMultiplier *= 3;

        wordScore += charScore;
    }

    currentScore += wordScore * wordMultiplier;
    updateScore(currentScore);
}

function getSquareForLetter(index, direction, startPosition) {
    // Calculate the x and y coordinates of the letter
    let x = startPosition.x;
    let y = startPosition.y;

    if (direction === 'horizontal') {
        x += index; // Move right for horizontal words
    } else {
        y += index; // Move down for vertical words
    }

    // Get the board square at the calculated position
    const square = document.querySelector(`.board-square[data-x="${x}"][data-y="${y}"]`);
    return square;
}

function updateScore(score) {
    let scoreBoard = document.getElementById('current-score');
    scoreBoard.textContent = score;
}

function getCurrentWord() {
    let horizontalWord = getWordFromDirection(lastPlacedTilePosition, 'horizontal');
    let verticalWord = getWordFromDirection(lastPlacedTilePosition, 'vertical');

    return horizontalWord.length > verticalWord.length ? horizontalWord : verticalWord;
}

function getWordFromDirection(position, direction) {
    let word = '';
    let x = position.x;
    let y = position.y;

    // Expand in one direction (left or up)
    while (x >= 0 && y >= 0 && hasTile(x, y)) {
        if (direction === 'horizontal') x--;
        else y--;
    }

    // Adjust position to start of word
    if (direction === 'horizontal') x++;
    else y++;

    // Expand in the opposite direction (right or down) and build the word
    while (x < 15 && y < 15 && hasTile(x, y)) {
        let tileContent = getTileContent(x, y);
        word += tileContent;
        if (direction === 'horizontal') x++;
        else y++;
    }

    return word;
}

function hasTile(x, y) {
    const square = document.querySelector(`.board-square[data-x="${x}"][data-y="${y}"]`);
    return square && square.childNodes.length > 0;
}

function getTileContent(x, y) {
    const square = document.querySelector(`.board-square[data-x="${x}"][data-y="${y}"]`);
    return square && square.childNodes.length > 0 ? square.childNodes[0].textContent : '';
}

function endTurn() {
    let word = getCurrentWord();
    console.log("Submitting word:", word); // Debugging: Log the word being submitted

    fetch('https://bhft82pbyj.execute-api.us-east-1.amazonaws.com/dev', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: word })
    })
    
    .then(response => response.json())
    .then(data => {
        console.log("API Response:", data); // Debugging: Log the API response

        if (data.isValid) {
            calculateAndAddScore(); // Calculate score based on the word
            refillTiles(); // Refill the tile rack
        } else {
            gameOver(currentScore); // End the game with the current score
        }
    })
    .catch(error => console.error('Error:', error));
}


function gameOver(finalScore) {
    const playerName = document.getElementById("playerName").value || "Anonymous";
    alert(`Game Over! Your final score is: ${finalScore}`);
    
    // Send the score and player name to the new API endpoint
    submitScore(playerName, finalScore);
}

function submitScore(playerName, score) {
    const apiUrl = 'https://kwnh243fki.execute-api.us-east-1.amazonaws.com/dev';

    fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: playerName, score: score })
    })
    .then(response => response.json())
    .then(data => console.log("Data sent successfully:", data))
    .catch(error => console.error('Error:', error));
}

function isDoubleWord(x, y) {
    const doubleWord = [
        { x: 8, y: 8 },
        { x: 2, y: 2 },
        { x: 3, y: 3 },
        { x: 4, y: 4 },
        { x: 5, y: 5 },
        { x: 11, y: 11 },
        { x: 12, y: 12 },
        { x: 13, y: 13 },
        { x: 14, y: 14 },
        { x: 2, y: 14 },
        { x: 3, y: 13 },
        { x: 4, y: 12 },
        { x: 5, y: 11 },
        { x: 11, y: 5 },
        { x: 12, y: 4 },
        { x: 13, y: 3 },
        { x: 14, y: 2 }
    ];

    return doubleWord.some(square => square.x - 1 === x && square.y - 1 === y);
}

function isTripleWord(x, y) {
    const tripleWord = [
        { x: 1, y: 1 },
        { x: 8, y: 1 },
        { x: 15, y: 1 },
        { x: 1, y: 8 },
        { x: 15, y: 8 },
        { x: 1, y: 15 },
        { x: 8, y: 15 },
        { x: 15, y: 15 }
    ];

    return tripleWord.some(square => square.x - 1 === x && square.y - 1 === y);
}

function isDoubleLetter(x, y) {
    const doubleLetter = [
        { x: 7, y: 7 },
        { x: 9, y: 7 },
        { x: 7, y: 9 },
        { x: 9, y: 9 },
        { x: 8, y: 4 },
        { x: 7, y: 3 },
        { x: 9, y: 3 },
        { x: 4, y: 1 },
        { x: 12, y: 1 },
        { x: 8, y: 12 },
        { x: 7, y: 13 },
        { x: 9, y: 13 },
        { x: 4, y: 15 },
        { x: 12, y: 15 },
        { x: 4, y: 8 },
        { x: 3, y: 7 },
        { x: 3, y: 9 },
        { x: 1, y: 4 },
        { x: 1, y: 12 },
        { x: 12, y: 8 },
        { x: 13, y: 7 },
        { x: 13, y: 9 },
        { x: 15, y: 4 },
        { x: 15, y: 12 },
    ];

    return doubleLetter.some(square => square.x - 1 === x && square.y - 1 === y);
}

function isTripleLetter(x, y) {
    const tripleLetter = [
        { x: 6, y: 2 },
        { x: 10, y: 2 },
        { x: 2, y: 6 },
        { x: 6, y: 6 },
        { x: 10, y: 6 },
        { x: 14, y: 6 },
        { x: 2, y: 10 },
        { x: 6, y: 10 },
        { x: 10, y: 10 },
        { x: 14, y: 10 },
        { x: 6, y: 14 },
        { x: 10, y: 14 }
    ];

    return tripleLetter.some(square => square.x - 1 === x && square.y - 1 === y);
}