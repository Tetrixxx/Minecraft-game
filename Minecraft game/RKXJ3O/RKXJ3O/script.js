
$(document).ready(function() {
    $('#startbutton').click(function (){

        $('#start').css('display','none');
        $('#content').show();

        var canvas = $('#game')[0];
        canvas.width = 650;
        canvas.height = 500;
        var ctx = canvas.getContext('2d');
        var images = ['attachments/image1.png', 'attachments/image2.png', 'attachments/image3.png', 'attachments/image4.png', 'attachments/image5.png'];
        var blocks = [];
        var playerBlock = null;
        var playerBlocks = [];
        // Pontszám
        var score = 0;
        // Clear számláló
        var clearCount = 0;
        // Utolsó clear időbélyege
        var lastClearTime = Date.now();
        var hang = new Audio();
        var clears = 0;

        // Az időzítő beállítása 10 másodpercre
        var timeLeft = 9;

        // Az időzítő frissítése másodpercenként
        var countdownTimer = setInterval(function() {
            document.getElementById('countdown').innerHTML = timeLeft;
            timeLeft -= 1;
            // Ha az idő lejárt, újraindítjuk a számlálót
            if (timeLeft <= 0) {
                timeLeft = 10;
            }
        }, 1000);


        // Load images
        for (var i = 0; i < images.length; i++) {
            var img = new Image();
            img.src = images[i];
            images[i] = img;
        }

        // Create blocks
        var blocks = [];
        for (var i = 0; i < 10; i++) {
            blocks[i] = [];
            for (var j = 0; j < 13; j++) {
                if (i < 3 && !(j === 6 && i > 0) && !(j === 5 && i === 2) && !(j === 7 && i === 2)) {
                    blocks[i][j] = {
                        image: images[Math.floor(Math.random() * images.length)],
                        x: j * 50,
                        y: i * 50
                    };
                } else {
                    blocks[i][j] = null;
                }
            }
        }

        // Játék vége ellenőrzése
        function checkGameOver() {
            for (var j = 0; j < blocks[0].length; j++) {
                if (blocks[blocks.length -1 ][j]) {

                    return true;
                }
            }
            return false;
        }

        // Move blocks and add new row every 10 seconds
        var gameInterval = setInterval(function() {
            // Ha vége a játéknak, állítsuk le az időzítőt
            if (checkGameOver()) {
                clearInterval(gameInterval);
                var audio = new Audio('attachments/Minecraft Death Sound Effect (128).mp3');
                audio.play();
                setTimeout(function (){
                    alert("A játékos időknek vége! Pontszámod:" + score);
                    location.reload();
                },1500);
                return;
            }
        });

        // Move blocks and add new row every 10 seconds
        setInterval(function() {
            // Move all blocks down
            for (var i = blocks.length - 1; i >= 0; i--) {
                for (var j = blocks[i].length - 1; j >= 0; j--) {
                    var block = blocks[i][j];
                    if (block) {
                        block.y += 50;
                        if (i < blocks.length - 1) {
                            blocks[i + 1][j] = block;
                        }
                        blocks[i][j] = null;
                    }
                }
            }

            // Add new row at the top
            blocks[0] = [];
            for (var j = 0; j < 13; j++) {
                blocks[0][j] = {
                    image: images[Math.floor(Math.random() * images.length)],
                    x: j * 50,
                    y: 0
                };
            }
        }, 10000);

        setInterval(draw, 100)
        function draw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (var i = 0; i < blocks.length; i++) {
                for (var j = 0; j < blocks[i].length; j++) {
                    var block = blocks[i][j];
                    if (block) {
                        ctx.drawImage(block.image, block.x, block.y, 50, 50);
                    }
                }
            }
            if (playerBlock) {
                ctx.drawImage(playerBlock.image, playerBlock.x, playerBlock.y, 50, 50);
            }
        }

        setInterval(clear, 100);
        function clear(){
            // Check for four blocks of the same type in a column
            for (var j = 0; j < blocks[0].length; j++) {
                for (var i = 0; i < blocks.length - 3; i++) {
                    if (blocks[i][j] && blocks[i+1][j] && blocks[i+2][j] && blocks[i+3][j] &&
                        blocks[i][j].image.src === blocks[i+1][j].image.src &&
                        blocks[i][j].image.src === blocks[i+2][j].image.src &&
                        blocks[i][j].image.src === blocks[i+3][j].image.src) {
                        var audio = new Audio('attachments/Minecraft xp sound effect (128).mp3');
                        audio.play();
                        // Remove the blocks
                        blocks[i][j] = null;
                        blocks[i+1][j] = null;
                        blocks[i+2][j] = null;
                        blocks[i+3][j] = null;


                        // Növeljük a pontszámot
                        score += 4;
                        document.getElementById('score').innerHTML = score;

                        // Növeljük a clear számlálót
                        clearCount++;



                        // Ha 5 mp-n belül 2 clear történt, adjunk hozzá plusz 2 pontot
                        if (clearCount >= 2 && Date.now() - lastClearTime <= 5000) {
                            score += 2;
                            document.getElementById('score').innerHTML = score;
                            clearCount = 0;
                            clears++;
                        }
                        if (clears===5 && Date.now() - lastClearTime <= 13000 ){
                            score += 5;
                            document.getElementById('score').innerHTML = score;
                            clears=0;
                        }


                        // Frissítjük az utolsó clear időbélyegét
                        lastClearTime = Date.now();

                    }
                }
            }
        }


        // Mouse move event
        $('#game').mousemove(function(e) {
            var x = e.clientX - canvas.offsetLeft;
            if (playerBlock) {
                var column = Math.floor(x / 50);
                playerBlock.x = column * 50;  // Snap the block to the nearest column
                draw();
            }
        });

        // Mouse click event
        $('#game').click(function(e) {
            var x = e.clientX - canvas.offsetLeft;
            var column = Math.floor(x / 50);

            if (playerBlock) {
                var i;
                for (i = blocks.length - 1; i >= 0  ; i--) {
                    if (blocks[i][column] != null) {
                        var audio = new Audio('attachments/Minecraft Item Drop Sound Effect! (128).mp3');
                        audio.play();
                        blocks[i+1][column] = playerBlock;  // Place the block in the first available position from the bottom
                        playerBlock.y = (i+1) * 50;
                        playerBlock = null;

                        break;
                    }else if ( i === 0 ) {
                        var audio = new Audio('attachments/Minecraft Item Drop Sound Effect! (128).mp3');
                        audio.play();
                        blocks[i][column] = playerBlock;  // Place the block in the first available position from the bottom
                        playerBlock.y = i * 50;
                        playerBlock = null;

                        break;
                    }
                }
            } else {
                for (var i = blocks.length - 1; i >= 0; i--) {
                    if (blocks[i][column]) {
                        playerBlock = blocks[i][column];
                        blocks[i][column] = null;  // Remove the block from the original position
                        playerBlock.y = 450;  // Move the block to the bottom of the screen
                        var audio = new Audio('attachments/Minecraft Item Drop Sound Effect! (128).mp3');
                        audio.play();
                        break;
                    }
                }
            }
            draw();
        });

        draw();
    });
});