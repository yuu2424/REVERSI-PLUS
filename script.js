
const cpuButton = document.getElementById("cpu-button");
const localButton = document.getElementById("local-button");
const onlineButton = document.getElementById("online-button");

cpuButton.addEventListener("click", () => {
    alert("CPU対戦は準備中です！");
});

localButton.addEventListener("click", () => {
    alert("2人対戦は準備中です！");
});

onlineButton.addEventListener("click", () => {
    alert("オンライン対戦は準備中です！");
});
