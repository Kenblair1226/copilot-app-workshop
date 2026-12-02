let state;
let selected = null;
let targets = [];
let busy = false;

async function api(path, body) {
  const options = body
    ? {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Workshop": "1",
        },
        body: JSON.stringify(body),
      }
    : {};
  const response = await fetch(`/api/${path}`, options);
  const value = await response.json();
  if (!response.ok) {
    throw new Error(value.error);
  }
  return value;
}

function samePoint(left, right) {
  return left && right && left[0] === right[0] && left[1] === right[1];
}

function pointLabel(x, y, piece) {
  const column = `第 ${x + 1} 列`;
  const row = `第 ${y + 1} 行`;
  return `${column}${row}，${piece ? state.names[piece] : "空位"}`;
}

function draw() {
  const board = document.querySelector("#board");
  board.replaceChildren();

  for (let y = 0; y < 10; y += 1) {
    for (let x = 0; x < 9; x += 1) {
      const piece = state.board[y][x];
      const button = document.createElement("button");
      const isTarget = targets.some((target) => samePoint(target, [x, y]));
      button.type = "button";
      button.className = [
        "cell",
        piece ? "piece" : "",
        piece === null ? "" : piece[0] === "r" ? "red" : "black",
        samePoint(selected, [x, y]) ? "selected" : "",
        isTarget ? "target" : "",
        isTarget && piece ? "capture" : "",
        state.last_move && samePoint(state.last_move.start, [x, y]) ? "last-start" : "",
        state.last_move && samePoint(state.last_move.end, [x, y]) ? "last-end" : "",
      ].filter(Boolean).join(" ");
      button.style.left = `${(x / 8) * 100}%`;
      button.style.top = `${(y / 9) * 100}%`;
      button.textContent = piece ? state.names[piece] : "";
      button.setAttribute("aria-label", pointLabel(x, y, piece));
      button.setAttribute("aria-pressed", String(samePoint(selected, [x, y])));
      button.dataset.x = x;
      button.dataset.y = y;
      button.onclick = () => click(x, y);
      board.append(button);
    }
  }

  const side = state.turn === "r" ? "紅方" : "黑方";
  const status = document.querySelector("#status");
  if (state.winner) {
    status.textContent = `${state.winner === "r" ? "紅方" : "黑方"}獲勝 · 已走 ${state.moves} 步`;
  } else {
    status.textContent =
      `${side}走棋 · 已走 ${state.moves} 步${state.checked ? " · 將軍！" : ""}`;
  }
  document.querySelector(".status i").classList.toggle("red-turn", state.turn === "r");
}

function showError(message) {
  document.querySelector("#error").textContent = message || "";
}

async function click(x, y) {
  if (busy || !state) return;
  showError("");

  try {
    if (selected && targets.some((target) => samePoint(target, [x, y]))) {
      busy = true;
      state = await api("move", { start: selected, end: [x, y] });
      selected = null;
      targets = [];
      draw();
      return;
    }

    const result = await api("select", { start: [x, y] });
    selected = [x, y];
    targets = result.moves;
    draw();
    if (targets.length === 0) {
      showError("這枚棋子目前沒有合法落點，請選另一枚棋子。");
    }
  } catch (error) {
    showError(error.message);
  } finally {
    busy = false;
  }
}

for (const action of ["undo", "reset"]) {
  document.querySelector(`#${action}`).onclick = async () => {
    if (busy) return;
    busy = true;
    showError("");
    try {
      state = await api(action, {});
      selected = null;
      targets = [];
      draw();
    } catch (error) {
      showError(error.message);
    } finally {
      busy = false;
    }
  };
}

api("state")
  .then((nextState) => {
    state = nextState;
    draw();
  })
  .catch((error) => showError(error.message));
