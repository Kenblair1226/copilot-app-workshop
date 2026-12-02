import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))
from xiangqi import Game


def empty_game():
    game = Game()
    game.board = [[None] * 9 for _ in range(10)]
    game.board[9][4] = "rK"
    game.board[0][3] = "bK"
    return game


def test_initial_board_has_red_turn_and_undo_restores_everything():
    game = Game()
    original = [row[:] for row in game.board]

    assert game.turn == "r"
    assert sum(piece is not None for row in game.board for piece in row) == 32
    game.move((0, 6), (0, 5))
    assert game.turn == "b"
    assert game.state()["last_move"] == {
        "start": [0, 6], "end": [0, 5], "side": "r",
    }

    game.undo()
    assert game.board == original
    assert game.turn == "r"
    assert game.last_move is None


def test_finished_game_has_no_move_hints():
    game = Game()
    game.winner = "r"

    assert game.moves((0, 6)) == []


def test_horse_cannot_cross_an_occupied_leg():
    game = empty_game()
    game.board[7][1] = "rH"
    game.board[7][2] = "bP"

    assert (3, 6) not in [tuple(move) for move in game.moves((1, 7))]
    game.board[7][2] = None
    assert (3, 6) in [tuple(move) for move in game.moves((1, 7))]


def test_elephant_cannot_cross_an_occupied_eye_or_river():
    game = empty_game()
    game.board[7][4] = "rE"
    game.board[6][3] = "bP"

    assert not game.pseudo((4, 7), (2, 5))
    game.board[6][3] = None
    assert game.pseudo((4, 7), (2, 5))
    game.board[6][4] = "rE"
    game.board[7][4] = None
    assert not game.pseudo((4, 6), (6, 4))


def test_cannon_requires_exactly_one_screen_only_when_capturing():
    game = empty_game()
    game.board[7][1], game.board[2][1] = "rC", "bR"

    assert not game.pseudo((1, 7), (1, 2))
    game.board[5][1] = "rP"
    assert game.pseudo((1, 7), (1, 2))
    game.board[4][1] = "bP"
    assert not game.pseudo((1, 7), (1, 2))
    assert game.pseudo((1, 7), (1, 6))


def test_flying_generals_and_self_check_are_illegal():
    game = empty_game()
    game.board[0][3] = None
    game.board[0][4] = "bK"
    game.board[5][4] = "rR"

    assert game.pseudo((4, 5), (4, 0))
    assert not game.legal((4, 5), (3, 5))

    game.board[5][4] = None
    game.board[7][4] = "rR"
    game.board[6][4] = "bR"
    assert not game.legal((4, 7), (3, 7))


def test_pawn_moves_forward_then_sideways_after_crossing():
    game = empty_game()
    game.board[5][0] = "rP"

    assert tuple(map(tuple, game.moves((0, 5)))) == ((0, 4),)
    game.board[4][0], game.board[5][0] = "rP", None
    assert set(map(tuple, game.moves((0, 4)))) == {(0, 3), (1, 4)}


def test_undo_is_explicit_when_history_is_empty():
    with pytest.raises(ValueError, match="還沒有走棋"):
        Game().undo()
