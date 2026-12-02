import os
import sys
import threading
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from tools.web import serve
from xiangqi import Game, coordinate

game = Game()
lock = threading.Lock()


def get_api(path):
    if path != "/api/state":
        raise ValueError("Unknown API")
    with lock:
        return game.state()


def post_api(path, body):
    global game
    with lock:
        if path == "/api/select":
            start = coordinate(tuple(body["start"])) if isinstance(body["start"], list) else None
            if start is None:
                raise ValueError("請選擇棋盤交點。")
            if game.winner:
                raise ValueError("棋局已經結束，請重新開局。")
            piece = game.board[start[1]][start[0]]
            if piece is None:
                raise ValueError("這個位置沒有棋子。")
            if piece[0] != game.turn:
                raise ValueError("現在輪到紅方走棋。" if game.turn == "r" else "現在輪到黑方走棋。")
            return {"moves": game.moves(start)}
        if path == "/api/move":
            start, end = body["start"], body["end"]
            if not all(isinstance(p, list) and len(p) == 2 for p in (start, end)):
                raise ValueError("Invalid coordinates")
            start_point, end_point = coordinate(tuple(start)), coordinate(tuple(end))
            if start_point is None or end_point is None:
                raise ValueError("請選擇棋盤交點。")
            game.move(start_point, end_point)
        elif path == "/api/undo":
            game.undo()
        elif path == "/api/reset":
            game = Game()
        else:
            raise ValueError("Unknown API")
        return game.state()


if __name__ == "__main__":
    serve(Path(__file__).parent, int(os.environ.get("PORT", "8011")),
          get_api=get_api, post_api=post_api, files={
        "/": "index.html", "/generated.html": "generated.html",
        "/style.css": "style.css", "/app.js": "app.js",
    })
