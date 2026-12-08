"""Two-player Chinese chess rules and game state."""
from copy import deepcopy


NAMES = {
    "rK": "帥",
    "rA": "仕",
    "rE": "相",
    "rH": "傌",
    "rR": "俥",
    "rC": "炮",
    "rP": "兵",
    "bK": "將",
    "bA": "士",
    "bE": "象",
    "bH": "馬",
    "bR": "車",
    "bC": "砲",
    "bP": "卒",
}


class Game:
    def __init__(self):
        self.board = [[None] * 9 for _ in range(10)]
        for side, back, cannon, pawn in (
            ("b", 0, 2, 3),
            ("r", 9, 7, 6),
        ):
            for x, kind in enumerate("RHEAKAEHR"):
                self.board[back][x] = side + kind
            for x in (1, 7):
                self.board[cannon][x] = side + "C"
            for x in (0, 2, 4, 6, 8):
                self.board[pawn][x] = side + "P"
        self.turn = "r"
        self.history = []
        self.winner = None

    @staticmethod
    def _inside(point):
        return (
            isinstance(point, (tuple, list))
            and len(point) == 2
            and all(type(value) is int for value in point)
            and 0 <= point[0] < 9
            and 0 <= point[1] < 10
        )

    @staticmethod
    def _palace(side, x, y):
        return 3 <= x <= 5 and (7 <= y <= 9 if side == "r" else 0 <= y <= 2)

    @staticmethod
    def _other(side):
        return "b" if side == "r" else "r"

    def king(self, side):
        for y in range(10):
            for x in range(9):
                if self.board[y][x] == side + "K":
                    return (x, y)
        return None

    def _blockers(self, start, end):
        x, y = start
        a, b = end
        if x == a:
            return sum(self.board[row][x] is not None for row in range(min(y, b) + 1, max(y, b)))
        return sum(self.board[y][column] is not None for column in range(min(x, a) + 1, max(x, a)))

    def pseudo(self, start, end):
        """Return whether a move follows the piece's movement pattern."""
        if not self._inside(start) or not self._inside(end) or start == end:
            return False
        x, y = start
        a, b = end
        piece = self.board[y][x]
        target = self.board[b][a]
        if not piece or (target and target[0] == piece[0]):
            return False

        side, kind = piece
        dx, dy = a - x, b - y
        if kind == "H":
            if (abs(dx), abs(dy)) == (2, 1):
                leg = (x + dx // 2, y)
            elif (abs(dx), abs(dy)) == (1, 2):
                leg = (x, y + dy // 2)
            else:
                return False
            return self.board[leg[1]][leg[0]] is None

        if kind == "E":
            eye = (x + dx // 2, y + dy // 2)
            return (
                abs(dx) == abs(dy) == 2
                and (b >= 5 if side == "r" else b <= 4)
                and self.board[eye[1]][eye[0]] is None
            )

        if kind == "A":
            return self._palace(side, a, b) and abs(dx) == abs(dy) == 1

        if kind == "P":
            forward = -1 if side == "r" else 1
            crossed = y <= 4 if side == "r" else y >= 5
            return (dx == 0 and dy == forward) or (
                crossed and abs(dx) == 1 and dy == 0
            )

        if kind == "K":
            if abs(dx) + abs(dy) == 1:
                return self._palace(side, a, b)
            return (
                dx == 0
                and target == self._other(side) + "K"
                and self._blockers(start, end) == 0
            )

        if dx != 0 and dy != 0:
            return False
        blockers = self._blockers(start, end)
        if kind == "R":
            return blockers == 0
        if kind == "C":
            return blockers == (1 if target else 0)
        return False

    def checked(self, side):
        king = self.king(side)
        if king is None:
            return True
        return any(
            piece
            and piece[0] != side
            and self.pseudo((x, y), king)
            for y, row in enumerate(self.board)
            for x, piece in enumerate(row)
        )

    def legal(self, start, end, side=None):
        side = side or self.turn
        if side not in ("r", "b") or not self.pseudo(start, end):
            return False
        x, y = start
        if self.board[y][x][0] != side:
            return False

        a, b = end
        piece, target = self.board[y][x], self.board[b][a]
        self.board[b][a], self.board[y][x] = piece, None
        safe = not self.checked(side)
        self.board[y][x], self.board[b][a] = piece, target
        return safe

    def moves(self, start):
        if self.winner or not self._inside(start):
            return []
        x, y = start
        piece = self.board[y][x]
        if not piece or piece[0] != self.turn:
            return []
        return [
            [a, b]
            for b in range(10)
            for a in range(9)
            if self.legal(start, (a, b), self.turn)
        ]

    def move(self, start, end):
        if self.winner:
            raise ValueError("這盤棋已結束，請重新開局。")
        if not self.legal(start, end, self.turn):
            raise ValueError("這一步不符合象棋規則，或會讓己方被將軍。")

        self.history.append((deepcopy(self.board), self.turn, self.winner))
        x, y = start
        a, b = end
        self.board[b][a], self.board[y][x] = self.board[y][x], None
        mover = self.turn
        self.turn = self._other(mover)
        if self.king(self.turn) is None or not self._has_legal_move(self.turn):
            self.winner = mover

    def _has_legal_move(self, side):
        return any(
            self.board[y][x]
            and self.board[y][x][0] == side
            and any(self.legal((x, y), (a, b), side) for b in range(10) for a in range(9))
            for y in range(10)
            for x in range(9)
        )

    def undo(self):
        if not self.history:
            raise ValueError("還沒有走棋，不能悔棋。")
        self.board, self.turn, self.winner = self.history.pop()

    def state(self):
        return {
            "board": self.board,
            "turn": self.turn,
            "winner": self.winner,
            "checked": self.checked(self.turn),
            "moves": len(self.history),
            "names": NAMES,
        }
