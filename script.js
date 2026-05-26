// HTML5 CANVAS INITIALIZATION
// Getting the HTML5 canvas element
const canvas = document.getElementById("gameCanvas");

// Creating 2D rendering context
// allows the drawing graphics on canvas
const ctx = canvas.getContext("2d");


// AUDIO SYSTEM
// Stores menu background music tracks
const menuTracks = [

    "assets/menu1.mp3",
    "assets/menu2.mp3"
];


// Stores gameplay music tracks
const gameTracks = [

    "assets/drake2.mp3",
    "assets/drake4.mp3"
];


// Holds current playing audio
let currentMusic = null;


// Stops music playback
function stopMusic() {

    if (currentMusic) {

        // Pause audio
        currentMusic.pause();

        // Reset playback time
        currentMusic.currentTime = 0;
    }
}


// Plays random menu soundtrack
function playRandomMenuMusic() {

    stopMusic();

    const randomTrack =
        menuTracks[Math.floor(
            Math.random() * menuTracks.length
        )];

    currentMusic = new Audio(randomTrack);

    currentMusic.volume = 0.12;

    currentMusic.addEventListener("ended", () => {

        if (
            gameState === "menu" ||
            gameState === "rules"
        ) {

            playRandomMenuMusic();
        }
    });

    currentMusic.play().catch(err => {
        console.log(err);
    });
}


// Plays random gameplay soundtrack
function playRandomGameMusic() {

    stopMusic();

    const randomTrack =
        gameTracks[Math.floor(
            Math.random() * gameTracks.length
        )];

    currentMusic = new Audio(randomTrack);

    currentMusic.volume = 0.25;

    currentMusic.addEventListener("ended", () => {

        if (gameState === "playing") {

            playRandomGameMusic();
        }
    });

    currentMusic.play().catch(err => {
        console.log(err);
    });
}


// GAME STATES

// Tracks current game state
let gameState = "menu";

// Tracks game over state
let gameOver = false;


// APPLICATION STAGE
// Defining objects, controls,
// game logic and interactions

let score = 0;

let revives = 5;

let highScore =
    localStorage.getItem("cyberHighScore") || 0;

let gameSpeed = 5.8;

let gravity = 0.8;

let hitCooldown = 0;


// PLAYER OBJECT
// Stores player position,
// dimensions and movement physics

const player = {

    x: 120,
    y: 350,

    width: 60,
    height: 80,

    velocityY: 0,

    jumpCount: 0
};


// OBSTACLE OBJECT
// Player must avoid this object

const obstacle = {

    x: 1000,
    y: 390,

    width: 40,
    height: 40,

    color: "#ff0055"
};


// ENERGY CUBE OBJECT
// Collectible object
// Gives bonus score

const energyCube = {

    x: 1400,
    y: 220,

    size: 35,

    rotation: 0
};


// STARS
// Stores star particles

const stars = [];


// Randomly generate stars
for (let i = 0; i < 100; i++) {

    stars.push({

        x: Math.random() * canvas.width,

        y: Math.random() * canvas.height,

        size: Math.random() * 2
    });
}


// MOVING BUILDINGS
// Application Stage:
// Creating skyline objects

const buildings = [

    {x: 0, height: 140},
    {x: 120, height: 180},
    {x: 260, height: 230},
    {x: 420, height: 190},
    {x: 560, height: 260},
    {x: 740, height: 170},
    {x: 880, height: 120},
    {x: 1020, height: 200},
    {x: 1160, height: 150}
];


// START MENU MUSIC

playRandomMenuMusic();


// CONTROLS

let countdownActive = false;


// Keyboard input handling
document.addEventListener("keydown", (e) => {

    
    // MENU -> RULES

    if (gameState === "menu") {

        if (e.code === "Enter") {

            gameState = "rules";
        }

        return;
    }


    // RULES -> GAMEPLAY

    if (gameState === "rules") {

        if (countdownActive) return;

        if (e.code === "Enter") {

            countdownActive = true;

            let count = 3;

            const countdown =
                document.getElementById("countdown");

            countdown.style.display = "block";

            countdown.innerText = count;

            const timer = setInterval(() => {

                count--;

                if (count > 0) {

                    countdown.innerText = count;

                } else {

                    clearInterval(timer);

                    countdown.innerText = "GO!";

                    setTimeout(() => {

                        countdown.style.display = "none";

                        gameState = "playing";

                        playRandomGameMusic();

                        countdownActive = false;

                    }, 700);
                }

            }, 1000);
        }

        return;
    }


    // GAMEPLAY CONTROLS

    if (gameState === "playing") {

        // ESC -> RETURN TO RULES
        if (e.code === "Escape") {

            gameState = "rules";

            stopMusic();

            playRandomMenuMusic();

            return;
        }


        // DOUBLE JUMP
        if (
            e.code === "Space" ||
            e.code === "ArrowUp"
        ) {

            if (player.jumpCount < 2) {

                player.velocityY = -15;

                player.jumpCount++;
            }
        }


        // RESTART GAME
        if (
            gameOver &&
            e.code === "KeyR"
        ) {

            location.reload();
        }
    }
});


// GEOMETRY STAGE
// Updating coordinates,
// movement and transformations

function update() {

    if (gameOver) return;

    // HIT COOLDOWN

    if (hitCooldown > 0) {

        hitCooldown--;
    }


    // PLAYER PHYSICS

    // Apply gravity
    player.velocityY += gravity;

    // Update vertical position
    player.y += player.velocityY;


    // Ground collision
    if (player.y >= 350) {

        player.y = 350;

        player.velocityY = 0;

        player.jumpCount = 0;
    }


    // OBSTACLE MOVEMENT

    obstacle.x -= gameSpeed;

    // Reset obstacle after leaving screen
    if (obstacle.x + obstacle.width < 0) {

        obstacle.x =
            canvas.width + Math.random() * 400;

        score++;

        // Increase difficulty slowly
        gameSpeed += 0.2;
    }


    // PARALLAX BUILDING MOVEMENT
    // Geometry transformation:
    // Creating depth illusion

    buildings.forEach(building => {

        // Buildings move slower
        // than foreground objects
        building.x -= gameSpeed * 0.25;

        // Recycle buildings
        if (building.x + 90 < 0) {

            building.x =
                canvas.width + Math.random() * 200;

            building.height =
                120 + Math.random() * 180;
        }
    });


    // STAR MOVEMENT

    stars.forEach(star => {

        // Slow distant movement
        star.x -= gameSpeed * 0.03;

        // Recycle stars
        if (star.x < 0) {

            star.x = canvas.width;

            star.y =
                Math.random() * canvas.height;
        }
    });


    // ENERGY CUBE MOVEMENT

    energyCube.x -= gameSpeed;

    if (energyCube.x < -50) {

        energyCube.x =
            canvas.width + Math.random() * 600;
    }


    // ROTATION TRANSFORMATION

    energyCube.rotation += 0.05;


    // ENERGY COLLECTION COLLISION

    const cubeHitbox = {

        x: energyCube.x,
        y: energyCube.y,

        width: energyCube.size,
        height: energyCube.size
    };


    if (

        player.x <
        cubeHitbox.x + cubeHitbox.width

        &&

        player.x + player.width >
        cubeHitbox.x

        &&

        player.y <
        cubeHitbox.y + cubeHitbox.height

        &&

        player.y + player.height >
        cubeHitbox.y

    ) {

        score += 10;

        energyCube.x =
            canvas.width + Math.random() * 600;
    }


    // PLAYER / OBSTACLE COLLISION

    if (

        player.x <
        obstacle.x + obstacle.width

        &&

        player.x + player.width >
        obstacle.x

        &&

        player.y <
        obstacle.y + obstacle.height

        &&

        player.y + player.height >
        obstacle.y

    ) {

        if (hitCooldown <= 0) {

            revives--;

            hitCooldown = 120;

            // Push obstacle away
            obstacle.x =
                canvas.width + 300;


            // GAME OVER
            if (revives <= 0) {

                stopMusic();

                gameOver = true;


                // Save high score
                if (score > highScore) {

                    highScore = score;

                    localStorage.setItem(
                        "cyberHighScore",
                        highScore
                    );
                }
            }
        }
    }


    // HUD UPDATE

    document.getElementById("highScoreText")
    .innerText = highScore;

    document.getElementById("speedText")
    .innerText = gameSpeed.toFixed(1);

    document.getElementById("reviveText")
    .innerText = revives;

    document.getElementById("stateText")
    .innerText = gameState.toUpperCase();


    if (currentMusic) {

        document.getElementById("musicText")
        .innerText =
            currentMusic.src.split("/").pop();
    }
}


// RASTERIZATION STAGE
// Rendering pixels, colors,
// gradients and visual effects

function drawBackground() {

    // GRADIENT BACKGROUND

    const gradient =
        ctx.createLinearGradient(
            0,
            0,
            0,
            canvas.height
        );

    gradient.addColorStop(0, "#050510");
    gradient.addColorStop(1, "#111133");

    ctx.fillStyle = gradient;

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // STARS

    ctx.fillStyle = "white";

    stars.forEach(star => {

        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    });

    // MOON

    ctx.beginPath();

    ctx.arc(
        850,
        90,
        50,
        0,
        Math.PI * 2
    );

    ctx.fillStyle =
        "rgba(255,255,255,0.15)";

    ctx.fill();


    // MOVING SKYLINE

    buildings.forEach(building => {

        ctx.save();

        ctx.shadowBlur = 25;

        ctx.shadowColor = "#00ffff";

        ctx.fillStyle = "#111133";

        // Draw building
        ctx.fillRect(

            building.x,

            canvas.height - building.height,

            90,

            building.height
        );

        // BUILDING WINDOWS

        ctx.fillStyle =
            "rgba(0,255,255,0.3)";

        for (
            let y = 0;
            y < building.height - 20;
            y += 25
        ) {

            ctx.fillRect(

                building.x + 20,

                canvas.height -
                building.height + y + 10,

                10,
                10
            );

            ctx.fillRect(

                building.x + 50,

                canvas.height -
                building.height + y + 10,

                10,
                10
            );
        }

        ctx.restore();
    });


    // GROUND LINE

    ctx.strokeStyle = "#00ffff";

    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.moveTo(0, 430);

    ctx.lineTo(canvas.width, 430);

    ctx.stroke();
}


// PLAYER RENDERING

function drawPlayer() {

    ctx.save();

    // Geometry transformation
    ctx.translate(
        player.x,
        player.y
    );


    // Flash effect after hit
    if (hitCooldown > 0) {

        ctx.globalAlpha = 0.5;
    }


    ctx.shadowBlur = 25;

    ctx.shadowColor = "#00ffff";


    // Head
    ctx.fillStyle = "#00ffff";

    ctx.fillRect(10, 0, 40, 25);


    // Eyes
    ctx.fillStyle = "#ff00ff";

    ctx.fillRect(18, 8, 6, 6);

    ctx.fillRect(36, 8, 6, 6);


    // Body
    ctx.fillStyle = "#00aaff";

    ctx.fillRect(5, 28, 50, 35);


    // Legs
    ctx.fillRect(10, 65, 10, 15);

    ctx.fillRect(40, 65, 10, 15);


    // Arms
    ctx.fillRect(-5, 30, 10, 10);

    ctx.fillRect(55, 30, 10, 10);

    ctx.restore();
}


// OBSTACLE RENDERING

function drawObstacle() {

    ctx.save();

    ctx.shadowBlur = 20;

    ctx.shadowColor = "#ff0055";

    ctx.fillStyle = obstacle.color;

    ctx.fillRect(

        obstacle.x,
        obstacle.y,

        obstacle.width,
        obstacle.height
    );

    ctx.restore();
}

// ENERGY CUBE RENDERING

function drawEnergyCube() {

    ctx.save();

    // Move origin to cube center
    ctx.translate(

        energyCube.x +
        energyCube.size / 2,

        energyCube.y +
        energyCube.size / 2
    );


    // Rotation transformation
    ctx.rotate(
        energyCube.rotation
    );

    ctx.shadowBlur = 25;

    ctx.shadowColor = "#ffff00";

    ctx.fillStyle = "#ffff00";

    ctx.fillRect(

        -energyCube.size / 2,
        -energyCube.size / 2,

        energyCube.size,
        energyCube.size
    );

    ctx.restore();
}


// SCORE DISPLAY

function drawScore() {

    ctx.fillStyle = "white";

    ctx.font = "30px Arial";

    ctx.fillText(
        "Score: " + score,
        30,
        50
    );
}


// GAME OVER SCREEN

function drawGameOver() {

    if (!gameOver) return;

    ctx.fillStyle = "white";

    ctx.font = "60px Arial";

    ctx.fillText(
        "GAME OVER",
        280,
        220
    );

    ctx.font = "35px Arial";

    ctx.fillText(
        "Press R to Restart",
        300,
        300
    );
}


// MENU SCREEN

function drawMenu() {

    drawBackground();

    ctx.fillStyle = "#00ffff";

    ctx.font = "75px Arial";

    ctx.shadowBlur = 30;

    ctx.shadowColor = "#00ffff";

    ctx.fillText(
        "CYBER RUNNER",
        210,
        180
    );

    ctx.font = "35px Arial";

    ctx.fillText(
        "Press ENTER",
        360,
        300
    );

    ctx.font = "25px Arial";

    ctx.fillText(
        "A Futuristic Endless Runner",
        280,
        380
    );
}


// RULES SCREEN

function drawRules() {

    drawBackground();

    ctx.fillStyle = "#ff00ff";

    ctx.font = "60px Arial";

    ctx.fillText(
        "HOW TO PLAY",
        260,
        120
    );

    ctx.font = "30px Arial";

    ctx.fillStyle = "white";

    ctx.fillText(
        "SPACE / ↑ → Double Jump",
        240,
        220
    );

    ctx.fillText(
        "Avoid neon obstacles",
        280,
        280
    );

    ctx.fillText(
        "Collect energy cubes",
        280,
        340
    );

    ctx.fillText(
        "You have 5 revives",
        300,
        400
    );

    ctx.fillStyle = "#00ffff";

    ctx.fillText(
        "Press ENTER to Start",
        280,
        470
    );
}


// MAIN GAME LOOP
// Continuously updates and
// redraws all game objects

function gameLoop() {

    // MENU
    if (gameState === "menu") {

        drawMenu();

        requestAnimationFrame(gameLoop);

        return;
    }


    // RULES
    if (gameState === "rules") {

        drawRules();

        requestAnimationFrame(gameLoop);

        return;
    }


    // GAMEPLAY LOOP

    // Update geometry and physics
    update();

    // Render scene
    drawBackground();

    drawPlayer();

    drawObstacle();

    drawEnergyCube();

    drawScore();

    drawGameOver();

    // Repeat rendering loop
    requestAnimationFrame(gameLoop);
}


// Start game loop
gameLoop();