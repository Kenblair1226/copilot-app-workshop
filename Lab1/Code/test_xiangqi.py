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


def test_finished_game_has_no_move_hints():
    game = Game()
    game.winner = "r"

    assert game.moves((0, 6)) == []


def test_opponent_and_empty_squares_have_no_move_hints():
    game = Game()

    assert game.moves((0, 3)) == []
    assert game.moves((4, 4)) == []


def test_generals_cannot_face_each_other():
    game = empty_game()
    game.board[9][4] = None
    game.board[8][4] = "rK"
    game.board[0][3] = None
    game.board[2][4] = "bK"
    game.board[5][4] = "rR"

    assert not game.legal((4, 5), (5, 5))
    game.board[5][4] = None
    assert game.checked("r")


def test_horse_leg_and_elephant_eye_are_blocked():
    game = empty_game()
    game.board[7][1] = "rH"
    game.board[7][2] = "bP"
    game.board[6][4] = "rE"
    game.board[5][3] = "bP"

    assert not game.pseudo((1, 7), (3, 6))
    assert not game.pseudo((4, 6), (2, 4))


def test_cannon_needs_exactly_one_screen_to_capture():
    game = empty_game()
    game.board[8][1] = "rC"
    game.board[2][1] = "bR"

    assert not game.pseudo((1, 8), (1, 2))
    game.board[5][1] = "rP"
    assert game.pseudo((1, 8), (1, 2))
    game.board[4][1] = "bP"

    assert not game.pseudo((1, 8), (1, 2))


def test_move_changes_turn_and_undo_restores_everything():
    game = Game()
    before = [row[:] for row in game.board]

    game.move((0, 6), (0, 5))
    assert game.turn == "b"

    game.undo()
    assert game.turn == "r"
    assert game.board == before
    with pytest.raises(ValueError, match="不能悔棋"):
        game.undo()
