// ===========================
// TETRIS - PARTE 1
// Configuración Inicial
// ===========================

const canvas = document.getElementById("tetris");
const ctx = canvas.getContext("2d");

const ROWS = 20;
const COLS = 10;
const BLOCK = 30;

ctx.scale(BLOCK, BLOCK);

// ===========================
// Colores
// ===========================

const COLORS = [
    null,
    "#00FFFF", // I
    "#FFFF00", // O
    "#8000FF", // T
    "#00FF00", // S
    "#FF0000", // Z
    "#0000FF", // J
    "#FF8800"  // L
];

// ===========================
// Tablero
// ===========================

function createBoard() {

    const board = [];

    for(let y=0;y<ROWS;y++){

        board.push(new Array(COLS).fill(0));

    }

    return board;

}

const board = createBoard();

// ===========================
// Piezas
// ===========================

const PIECES = [

[],

[
[1,1,1,1]
],

[
[2,2],
[2,2]
],

[
[0,3,0],
[3,3,3],
[0,0,0]
],

[
[0,4,4],
[4,4,0],
[0,0,0]
],

[
[5,5,0],
[0,5,5],
[0,0,0]
],

[
[6,0,0],
[6,6,6],
[0,0,0]
],

[
[0,0,7],
[7,7,7],
[0,0,0]
]

];

// ===========================
// Jugador
// ===========================

const player = {

    pos:{x:0,y:0},

    matrix:null,

    score:0,

    lines:0,

    level:1

};

// ===========================
// Dibujar un bloque
// ===========================

function drawMatrix(matrix,offset){

    matrix.forEach((row,y)=>{

        row.forEach((value,x)=>{

            if(value!==0){

                ctx.fillStyle=COLORS[value];

                ctx.fillRect(
                    x+offset.x,
                    y+offset.y,
                    1,
                    1
                );

                ctx.strokeStyle="#111";

                ctx.lineWidth=0.05;

                ctx.strokeRect(
                    x+offset.x,
                    y+offset.y,
                    1,
                    1
                );

            }

        });

    });

}

// ===========================
// Dibujar tablero
// ===========================

function draw(){

    ctx.fillStyle="#000";

    ctx.fillRect(0,0,COLS,ROWS);

    drawMatrix(board,{x:0,y:0});

    if(player.matrix){

        drawMatrix(player.matrix,player.pos);

    }

}

// ===========================
// Crear pieza aleatoria
// ===========================

function createPiece(){

    const id=Math.floor(Math.random()*7)+1;

    return PIECES[id].map(row=>row.slice());

}

// ===========================
// Posicionar pieza
// ===========================

function playerReset(){

    player.matrix=createPiece();

    player.pos.y=0;

    player.pos.x=(COLS/2|0)-(player.matrix[0].length/2|0);

}

// ===========================
// Inicio
// ===========================

playerReset();

draw();
// ===========================
// TETRIS - PARTE 2
// Movimiento y Colisiones
// ===========================

// Detectar colisiones
function collide(board, player){

    const matrix = player.matrix;
    const pos = player.pos;

    for(let y = 0; y < matrix.length; y++){

        for(let x = 0; x < matrix[y].length; x++){

            if(matrix[y][x] !== 0 &&
              (board[y + pos.y] &&
               board[y + pos.y][x + pos.x]) !== 0){

                return true;

            }

        }

    }

    return false;

}

// Unir pieza al tablero
function merge(board, player){

    player.matrix.forEach((row,y)=>{

        row.forEach((value,x)=>{

            if(value!==0){

                board[y+player.pos.y][x+player.pos.x]=value;

            }

        });

    });

}

// Mover izquierda y derecha
function playerMove(dir){

    player.pos.x += dir;

    if(collide(board,player)){

        player.pos.x -= dir;

    }

}

// Rotar matriz
function rotate(matrix){

    for(let y=0;y<matrix.length;y++){

        for(let x=0;x<y;x++){

            [
                matrix[x][y],
                matrix[y][x]

            ]=[

                matrix[y][x],
                matrix[x][y]

            ];

        }

    }

    matrix.forEach(row=>row.reverse());

}

// Rotar pieza
function playerRotate(){

    const pos = player.pos.x;

    let offset = 1;

    rotate(player.matrix);

    while(collide(board,player)){

        player.pos.x += offset;

        offset = -(offset + (offset>0?1:-1));

        if(offset > player.matrix[0].length){

            rotate(player.matrix);
            rotate(player.matrix);
            rotate(player.matrix);

            player.pos.x = pos;

            return;

        }

    }

}

// Caída automática
let dropCounter = 0;

let dropInterval = 1000;

let lastTime = 0;

function playerDrop(){

    player.pos.y++;

    if(collide(board,player)){

        player.pos.y--;

        merge(board,player);

        playerReset();

    }

    dropCounter=0;

}

// Animación principal
function update(time=0){

    const delta=time-lastTime;

    lastTime=time;

    dropCounter+=delta;

    if(dropCounter>dropInterval){

        playerDrop();

    }

    draw();

    requestAnimationFrame(update);

}

update();

// Controles
document.addEventListener("keydown",(event)=>{

    switch(event.key){

        case "ArrowLeft":
            playerMove(-1);
            break;

        case "ArrowRight":
            playerMove(1);
            break;

        case "ArrowDown":
            playerDrop();
            break;

        case "ArrowUp":
            playerRotate();
            break;

    }

});
// ===========================
// TETRIS - PARTE 3
// Líneas, Puntos y Game Over
// ===========================

// Eliminar líneas completas
function arenaSweep(){

    let rowCount = 1;

    outer:
    for(let y = board.length - 1; y >= 0; --y){

        for(let x = 0; x < board[y].length; ++x){

            if(board[y][x] === 0){

                continue outer;

            }

        }

        const row = board.splice(y,1)[0].fill(0);

        board.unshift(row);

        ++y;

        player.score += rowCount * 100;

        player.lines++;

        rowCount *= 2;

        if(player.lines % 10 === 0){

            player.level++;

            if(dropInterval > 150){

                dropInterval -= 100;

            }

        }

    }

    updateScore();

}

// Actualizar marcador
function updateScore(){

    document.getElementById("score").innerText = player.score;

    document.getElementById("lines").innerText = player.lines;

    document.getElementById("level").innerText = player.level;

}

// Reemplaza la función playerDrop por esta
playerDrop = function(){

    player.pos.y++;

    if(collide(board,player)){

        player.pos.y--;

        merge(board,player);

        arenaSweep();

        playerReset();

        if(collide(board,player)){

            board.forEach(row=>row.fill(0));

            alert("GAME OVER");

            player.score = 0;
            player.lines = 0;
            player.level = 1;
            dropInterval = 1000;

            updateScore();

        }

    }

    dropCounter = 0;

}

// Botón Reiniciar
document.getElementById("restartBtn").addEventListener("click",()=>{

    board.forEach(row=>row.fill(0));

    player.score = 0;
    player.lines = 0;
    player.level = 1;

    dropInterval = 1000;

    playerReset();

    updateScore();

});

// Botón Pausa
let paused = false;

document.getElementById("pauseBtn").addEventListener("click",()=>{

    paused = !paused;

    if(paused){

        dropInterval = 99999999;

    }else{

        dropInterval = Math.max(100,1000-((player.level-1)*100));

    }

});

// Botón Iniciar
document.getElementById("startBtn").addEventListener("click",()=>{

    playerReset();

    updateScore();

});

updateScore();
// ===========================
// TETRIS - PARTE 4
// Hard Drop, Ghost, Hold
// ===========================

// HARD DROP (barra espaciadora)
function hardDrop(){

    while(!collide(board,player)){

        player.pos.y++;

    }

    player.pos.y--;

    playerDrop();

}

// Ghost piece (sombra)
function ghost(){

    let ghostPlayer = {

        pos: {x: player.pos.x, y: player.pos.y},

        matrix: player.matrix

    };

    while(!collide(board,ghostPlayer)){

        ghostPlayer.pos.y++;

    }

    ghostPlayer.pos.y--;

    return ghostPlayer;

}

// HOLD PIECE
let holdPiece = null;
let canHold = true;

function hold(){

    if(!canHold) return;

    if(holdPiece === null){

        holdPiece = player.matrix;

        playerReset();

    } else {

        let temp = player.matrix;

        player.matrix = holdPiece;

        holdPiece = temp;

        player.pos.y = 0;

        player.pos.x = (COLS/2|0)-(player.matrix[0].length/2|0);

    }

    canHold = false;

}

// Dibujar ghost (modifica draw)
const oldDraw = draw;

draw = function(){

    ctx.fillStyle="#000";

    ctx.fillRect(0,0,COLS,ROWS);

    // tablero
    drawMatrix(board,{x:0,y:0});

    // ghost piece
    let g = ghost();

    ctx.globalAlpha = 0.3;

    drawMatrix(g.matrix,g.pos);

    ctx.globalAlpha = 1;

    // pieza actual
    if(player.matrix){

        drawMatrix(player.matrix,player.pos);

    }

}

// Control de teclado extendido
document.addEventListener("keydown",(event)=>{

    switch(event.key){

        case " ":
            hardDrop();
            break;

        case "c":
            hold();
            break;

    }

});
// ===========================
// TETRIS - PARTE 5 FINAL
// NEXT PIECES + MEJORAS
// ===========================

// NEXT PIECES
let nextPieces = [];

function refillNext(){

    while(nextPieces.length < 5){

        let id = Math.floor(Math.random()*7)+1;

        nextPieces.push(PIECES[id].map(r=>r.slice()));

    }

}

function drawNext(){

    const nextCanvas = document.getElementById("next");
    const nctx = nextCanvas.getContext("2d");

    nctx.fillStyle="#000";
    nctx.fillRect(0,0,nextCanvas.width,nextCanvas.height);

    nextPieces.forEach((piece,i)=>{

        piece.forEach((row,y)=>{

            row.forEach((value,x)=>{

                if(value !== 0){

                    nctx.fillStyle = COLORS[value];

                    nctx.fillRect(
                        x*20,
                        y*20 + i*70,
                        20,
                        20
                    );

                }

            });

        });

    });

}

// MODIFICAR RESET DE PIEZA
const oldReset = playerReset;

playerReset = function(){

    refillNext();

    player.matrix = nextPieces.shift();

    player.pos.y = 0;

    player.pos.x = (COLS/2|0)-(player.matrix[0].length/2|0);

    canHold = true;

    drawNext();

}

// ACTUALIZAR DRAW LOOP
const oldUpdate = update;

update = function(time=0){

    const delta = time - lastTime;

    lastTime = time;

    if(!paused){

        dropCounter += delta;

        if(dropCounter > dropInterval){

            playerDrop();

        }

        draw();

        drawNext();

    }

    requestAnimationFrame(update);

}

update();

// INICIALIZAR NEXT
refillNext();
drawNext();

// TECLADO EXTRA (REEMPLAZAR LISTENER FINAL)
document.addEventListener("keydown",(event)=>{

    if(paused) return;

    switch(event.key){

        case "ArrowLeft":
            playerMove(-1);
            break;

        case "ArrowRight":
            playerMove(1);
            break;

        case "ArrowDown":
            playerDrop();
            break;

        case "ArrowUp":
            playerRotate();
            break;

        case " ":
            hardDrop();
            break;

        case "c":
            hold();
            break;

        case "p":
            paused = !paused;
            break;

    }

});