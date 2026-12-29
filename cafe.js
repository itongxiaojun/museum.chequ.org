import food from "./menu.webp";
import cafe from "./whale.webp";
const $ = (id) => document.getElementById(id);
document.documentElement.style.setProperty("--food", "url(" + food + ")");
export function choices(items, key, value) {
  return (
    '<div class="order">' +
    items
      .map((label, n) => {
        const i = key === "drink" ? n : n + 6;
        return (
          "<button data-" +
          key +
          '="' +
          n +
          '" class="' +
          (n === value ? "active" : "") +
          '"><i class="dish" style="background-position:' +
          ((i % 4) * 100) / 3 +
          "% " +
          Math.floor(i / 4) * 50 +
          '%"></i>' +
          label +
          "</button>"
        );
      })
      .join("") +
    "</div>"
  );
}
export function sit(drink, dessert, label, reorder) {
  const area = document.createElement("section");
  area.id = "windowSeat";
  area.innerHTML =
    '<canvas width="1672" height="940"></canvas><small></small><div class="row"><button id="postcard">保存纪念照</button><button id="more">重新点单</button><button id="leave">离开座位</button></div>';
  document.body.append(area);
  area.querySelector("small").textContent = label;
  const canvas = area.querySelector("canvas"),
    c = canvas.getContext("2d");
  const room = new Image(),
    sheet = new Image();
  room.src = cafe;
  sheet.src = food;
  function serve() {
    c.drawImage(room, 0, 0, 1672, 940);
    const tile = sheet.width / 4;
    for (const [id, cx] of [
      [drink, 679],
      [6 + dessert, 908],
    ]) {
      const size = id < 6 ? 209 : 214;
      // Alpha-test the translucent backing of the sprites when drawing on wood.
      const sprite = document.createElement("canvas");
      sprite.width = sprite.height = size;
      const brush = sprite.getContext("2d");
      brush.drawImage(
        sheet,
        (id % 4) * tile,
        Math.floor(id / 4) * tile,
        tile,
        tile,
        0,
        0,
        size,
        size,
      );
      const pixels = brush.getImageData(0, 0, size, size);
      for (let i = 3; i < pixels.data.length; i += 4)
        pixels.data[i] = (pixels.data[i] - 201) * 9;
      brush.putImageData(pixels, 0, 0);
      c.save();
      c.shadowOffsetY = 7;
      c.shadowBlur = 12;
      c.shadowColor = "#25150eae";
      c.drawImage(sprite, cx - size / 2, 834 - size);
      c.restore();
    }
  }
  $("postcard").disabled = true;
  Promise.all([sheet.decode(), room.decode()]).then(() => {
    if (!area.isConnected) return;
    serve();
    $("postcard").disabled = false;
  });
  $("postcard").onclick = () => {
    c.fillStyle = "#011b22d9";
    c.fillRect(0, 868, 1672, 72);
    c.fillStyle = "#ffe0a9";
    c.font = '28px "Songti SC",serif';
    c.fillText("地球国家博物馆    /    海洋咖啡厅", 46, 913);
    c.textAlign = "right";
    c.fillText(label, 1626, 913);
    c.textAlign = "left";
    const link = document.createElement("a");
    link.download = "鲸鱼窗边的下午.jpg";
    link.href = canvas.toDataURL("image/jpeg", 0.96);
    link.click();
    serve();
  };
  $("leave").onclick = () => area.remove();
  $("more").onclick = () => {
    area.remove();
    reorder();
  };
  $("leave").focus();
}
