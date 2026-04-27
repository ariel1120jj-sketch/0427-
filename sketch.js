let video;
let bodyPose;
let poses = [];
let connections;

function preload() {
  // 新版 ml5 語法，指定使用 MoveNet 模型
  bodyPose = ml5.bodyPose("MoveNet", { flipHorizontal: true });
}

function setup() {
  // 針對手機畫面進行寬度適配
  let canvasWidth = windowWidth < 640 ? windowWidth : 640;
  let canvasHeight = (canvasWidth * 4) / 3;
  let canvas = createCanvas(canvasWidth, canvasHeight);
  
  // 將畫布放入 HTML 的容器中
  canvas.parent('canvas-container');

  // 設定相機參數：優先使用前置鏡頭
  let constraints = {
    video: {
      facingMode: "user",
      width: { ideal: 640 },
      height: { ideal: 480 }
    },
    audio: false
  };

  // 啟動相機並處理錯誤
  video = createCapture(constraints, function(stream) {
    console.log("攝影機啟動成功");
  }, function(err) {
    console.error("相機無法啟動，嘗試通用模式", err);
    video = createCapture(VIDEO);
    video.hide();
  });
  
  video.size(canvasWidth, canvasHeight);
  video.hide();

  // 開始偵測
  bodyPose.detectStart(video, gotPoses);
  
  // 取得骨架連接線定義
  connections = bodyPose.getSkeleton();
}

function gotPoses(results) {
  poses = results;
  if (poses.length > 0) {
    select('#status').html('偵測中 (AI Active)');
  }
}

function draw() {
  // 鏡像翻轉處理：讓畫面像照鏡子一樣自然
  push();
  translate(width, 0);
  scale(-1, 1);
  
  // 繪製影片
  image(video, 0, 0, width, height);

  // 繪製偵測結果
  if (poses.length > 0) {
    for (let i = 0; i < poses.length; i++) {
      let pose = poses[i];
      
      // 繪製骨架連線
      for (let j = 0; j < connections.length; j++) {
        let pointAIndex = connections[j][0];
        let pointBIndex = connections[j][1];
        let pointA = pose.keypoints[pointAIndex];
        let pointB = pose.keypoints[pointBIndex];

        if (pointA.confidence > 0.1 && pointB.confidence > 0.1) {
          stroke(0, 255, 0);
          strokeWeight(3);
          line(pointA.x, pointA.y, pointB.x, pointB.y);
        }
      }

      // 繪製關鍵點
      for (let j = 0; j < pose.keypoints.length; j++) {
        let keypoint = pose.keypoints[j];
        if (keypoint.confidence > 0.1) {
          fill(0, 255, 0);
          noStroke();
          circle(keypoint.x, keypoint.y, 10);
        }
      }
    }
  }
  pop();
}

function windowResized() {
  let canvasWidth = windowWidth < 640 ? windowWidth : 640;
  let canvasHeight = (canvasWidth * 4) / 3;
  resizeCanvas(canvasWidth, canvasHeight);
}