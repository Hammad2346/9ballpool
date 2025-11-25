let balls = [];
let stick;
let board;
let ghostball;

function setup() {
    createCanvas(1280, 628);
    balls[0] = new Ball(300, 300);
    for (let i = 1; i <= 9; i++) {
        balls[i] = new Ball(700, 300);
    }
    stick = new Stick(balls[0]);
    ghostball = new ghostBall(stick);
    board = new Board();
}

class Ball {
    constructor(x, y) {
        this.weight = 10;
        this.radius = 10;
        this.x = x;
        this.y = y;
        this.x_force = 0;
        this.y_force = 0;
        this.angle;
        this.friction = 0.991;
        this.stopThreshold = 0.08;
    }

    applyForce(force, angle) {
        this.angle = angle;
        this.x_force = force * cos(this.angle);
        this.y_force = force * sin(this.angle);
    }

    move() {
        this.x += this.x_force;
        this.y += this.y_force;

        this.x_force *= this.friction;
        this.y_force *= this.friction;

        if (abs(this.x_force) < this.stopThreshold) this.x_force = 0;
        if (abs(this.y_force) < this.stopThreshold) this.y_force = 0;
    }

    draw() {
        fill(255);
        noStroke();
        ellipse(this.x, this.y, this.radius * 2, this.radius * 2);
    }
}

class ghostBall {
    constructor(stick) {
        this.x = stick.x;
        this.y = stick.y;
        this.radius = 10;
        this.diameter = this.radius * 2;
    }

    calculate() {
        this.x = stick.x;
        this.y = stick.y;

        let stepLimit = 1000; 
        let step = 0;

        while (!this.ballsHitDetection() && !wallHitDetection(this) && step < stepLimit) {
            this.x += cos(stick.angle) * this.diameter/3;
            this.y += sin(stick.angle) * this.diameter/3;
            step++;
        }
    }

    ballsHitDetection() {
        for (let i = 1; i < balls.length; i++) {
            let d = dist(this.x, this.y, balls[i].x, balls[i].y);
            if (d < this.radius/2 +this.radius + balls[i].radius) {
                return true;
            }
        }
        return false;
    }

    draw() {
        stroke(255); 
        line(stick.x, stick.y, this.x, this.y);
        noFill();
        stroke( 255); 
        ellipse(this.x, this.y, this.diameter, this.diameter);
    }
}


class Stick {
    constructor(stagger) {
        this.stickOffset = stagger.radius;
        this.x = stagger.x - this.stickOffset;
        this.y = stagger.y - this.stickOffset;
        this.angle = 0;
        this.length = 100; 
    }

    draw() {
        stroke(139, 69, 19);
        let stickEndX = this.x + this.length * cos(this.angle + Math.PI);
        let stickEndY = this.y + this.length * sin(this.angle + Math.PI);
        line(this.x, this.y, stickEndX, stickEndY);
    }
}

class Board {
    constructor() {
        this.x = 100;
        this.y = 80;
        this.width = 1000;
        this.height = 450;
        this.holeSize = 50;
        this.holes = {
            tr: { x: this.x, y: this.y },
            tm: { x: this.x + this.width / 2, y: this.y },
            tl: { x: this.x + this.width, y: this.y },
            br: { x: this.x, y: this.y + this.height },
            bm: { x: this.x + this.width / 2, y: this.y + this.height },
            bl: { x: this.x + this.width, y: this.y + this.height }
        };
    }

    draw() {
        noFill();
        stroke(255);
        rect(this.x, this.y, this.width, this.height);
        for (let key in this.holes) {
            let hole = this.holes[key];
            ellipse(hole.x, hole.y, this.holeSize, this.holeSize);
        }
    }
}

function wallHit(ball) {
    
    if (ball.y - ball.radius <= board.y) {
        ball.y = board.y + ball.radius;
        ball.y_force *= -1;
    }
    if (ball.y + ball.radius >= board.y + board.height) {
        ball.y = board.y + board.height - ball.radius;
        ball.y_force *= -1;
    }

   
    if (ball.x - ball.radius <= board.x) {
        ball.x = board.x + ball.radius;
        ball.x_force *= -1;
    }
    if (ball.x + ball.radius >= board.x + board.width) {
        ball.x = board.x + board.width - ball.radius;
        ball.x_force *= -1;
    }
}


function wallHitDetection(ball) {
    if (
        ball.y - ball.radius <= board.y ||
        ball.y + ball.radius >= board.y + board.height ||
        ball.x - ball.radius <= board.x ||
        ball.x + ball.radius >= board.x + board.width
    ) {
        return true;
    }
    return false;
}

function hitHole(balls) {
    for (let i = 0; i < balls.length; i++) {
        for (let key in board.holes) {
            let hole = board.holes[key];
            let d = dist(balls[i].x, balls[i].y, hole.x, hole.y);
            if (d < balls[i].radius + board.holeSize / 2) {
                if (i != 0) {
                    balls[i].x_force = 0;
                    balls[i].y_force = 0;
                    balls[i].x = hole.x;
                    balls[i].y = hole.y;
                }
            }
        }
    }
}

function hitBalls(balls) {
    for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
            let d = dist(balls[i].x, balls[i].y, balls[j].x, balls[j].y);
            if (d < 2 * balls[i].radius) {
                let angle = atan2(balls[i].y - balls[j].y, balls[i].x - balls[j].x);
                balls[i].angle = angle + Math.PI;
                balls[j].angle = angle - Math.PI;
                let tempX = balls[i].x_force;
                let tempY = balls[i].y_force;
                balls[i].x_force = balls[j].x_force;
                balls[i].y_force = balls[j].y_force;
                balls[j].x_force = tempX;
                balls[j].y_force = tempY;
            }
        }
    }
}

function mousePressed() {
    let force = 20;
    balls[0].applyForce(force, stick.angle);
}

function draw() {
    background(0);
    board.draw();
    for (let i = 0; i < balls.length; i++) {
        balls[i].move();
        wallHit(balls[i]);
        balls[i].draw();
    }
    hitBalls(balls);
    hitHole(balls);

    if (balls[0].x_force === 0 && balls[0].y_force === 0) {
        stick.x = balls[0].x;
        stick.y = balls[0].y;
        stick.angle = atan2(mouseY - stick.y, mouseX - stick.x); 
        ghostball.calculate();
        ghostball.draw();
        stick.draw();
    }
}
