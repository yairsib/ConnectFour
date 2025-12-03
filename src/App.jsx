import React, { useState, useEffect } from "react";
import "./index.css";

// צבעים: שם בעברית + ערך HEX
const COLOR_OPTIONS = [
    { name: "אדום", value: "#e74c3c" },
    { name: "כחול", value: "#3498db" },
    { name: "ירוק", value: "#2ecc71" },
    { name: "צהוב", value: "#f1c40f" },
    { name: "סגול", value: "#9b59b6" },
    { name: "כתום", value: "#e67e22" },
];

// יצירת לוח ריק
function createEmptyBoard(rows, cols) {
    return Array.from({ length: rows }, () => Array(cols).fill(null));
}

// בדיקת ניצחון – 4 בשורה
function checkWinner(board, player) {
    const rows = board.length;
    const cols = board[0].length;
    const t = player;

    // אופקי
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c <= cols - 4; c++) {
            if (
                board[r][c] === t &&
                board[r][c + 1] === t &&
                board[r][c + 2] === t &&
                board[r][c + 3] === t
            ) {
                return true;
            }
        }
    }

    // אנכי
    for (let c = 0; c < cols; c++) {
        for (let r = 0; r <= rows - 4; r++) {
            if (
                board[r][c] === t &&
                board[r + 1][c] === t &&
                board[r + 2][c] === t &&
                board[r + 3][c] === t
            ) {
                return true;
            }
        }
    }

    // אלכסון ימינה־למטה
    for (let r = 0; r <= rows - 4; r++) {
        for (let c = 0; c <= cols - 4; c++) {
            if (
                board[r][c] === t &&
                board[r + 1][c + 1] === t &&
                board[r + 2][c + 2] === t &&
                board[r + 3][c + 3] === t
            ) {
                return true;
            }
        }
    }

    // אלכסון שמאלה־למטה
    for (let r = 0; r <= rows - 4; r++) {
        for (let c = 3; c < cols; c++) {
            if (
                board[r][c] === t &&
                board[r + 1][c - 1] === t &&
                board[r + 2][c - 2] === t &&
                board[r + 3][c - 3] === t
            ) {
                return true;
            }
        }
    }

    return false;
}

function isBoardFull(board) {
    return board.every((row) => row.every((cell) => cell !== null));
}

// מחזיר את השורה הריקה הכי נמוכה בעמודה, או null אם עמודה מלאה
function findTargetRow(board, col) {
    for (let r = board.length - 1; r >= 0; r--) {
        if (board[r][col] === null) return r;
    }
    return null;
}

export default function App() {
    const [screen, setScreen] = useState("config"); // "config" | "game"

    const [rows, setRows] = useState(6);
    const [cols, setCols] = useState(7);
    const [mode, setMode] = useState("human"); // "human" | "computer"

    const [p1Color, setP1Color] = useState(COLOR_OPTIONS[0].value);
    const [p2Color, setP2Color] = useState(COLOR_OPTIONS[1].value);

    const [board, setBoard] = useState(createEmptyBoard(rows, cols));
    const [currentPlayer, setCurrentPlayer] = useState(1);
    const [winner, setWinner] = useState(null); // null | 1 | 2 | "draw"
    const [message, setMessage] = useState("");
    const [isComputerThinking, setIsComputerThinking] = useState(false);

    // האם כרגע יש אנימציה של נפילה שרצה
    const [isAnimating, setIsAnimating] = useState(false);

    // כשמשנים שורות/עמודות – מאפסים משחק
    useEffect(() => {
        setBoard(createEmptyBoard(rows, cols));
        setCurrentPlayer(1);
        setWinner(null);
        setMessage("");
        setIsComputerThinking(false);
        setIsAnimating(false);
    }, [rows, cols]);

    const handleStartGame = (e) => {
        e.preventDefault();

        const r = Math.max(4, Math.min(10, Number(rows) || 6));
        const c = Math.max(4, Math.min(10, Number(cols) || 7));

        if (p1Color === p2Color) {
            alert("לשני השחקנים חייב להיות צבע שונה.");
            return;
        }

        setRows(r);
        setCols(c);
        setBoard(createEmptyBoard(r, c));
        setCurrentPlayer(1);
        setWinner(null);
        setMessage("");
        setIsComputerThinking(false);
        setIsAnimating(false);
        setScreen("game");
    };

    // אנימציית נפילה: הדיסק עובר שורה־שורה עד ל־targetRow
    const startAnimatedDrop = (player, col, targetRow) => {
        setIsAnimating(true);

        let currentRow = 0;
        let prevRow = null;

        const step = () => {
            setBoard((prevBoard) => {
                const newBoard = prevBoard.map((row) => [...row]);

                // ניקוי המיקום הקודם של האנימציה (רק בעמודה הזו, ורק השורה הקודמת)
                if (prevRow !== null && newBoard[prevRow][col] === player) {
                    newBoard[prevRow][col] = null;
                }

                // מציבים את החלק בשורה הנוכחית
                newBoard[currentRow][col] = player;

                return newBoard;
            });

            if (currentRow < targetRow) {
                prevRow = currentRow;
                currentRow += 1;
                setTimeout(step, 45); // מהירות הנפילה – קטן יותר = יותר מהר
            } else {
                // הגענו לשורה הסופית – קובעים תוצאה / תור הבא
                setBoard((prevBoard) => {
                    const finalBoard = prevBoard.map((row) => [...row]);
                    finalBoard[targetRow][col] = player;

                    const didWin = checkWinner(finalBoard, player);
                    const full = isBoardFull(finalBoard);

                    if (didWin) {
                        setWinner(player);
                        if (player === 1) {
                            setMessage("שחקן 1 ניצח!");
                        } else {
                            setMessage(mode === "human" ? "שחקן 2 ניצח!" : "המחשב ניצח!");
                        }
                    } else if (full) {
                        setWinner("draw");
                        setMessage("המשחק הסתיים בתיקו.");
                    } else {
                        const next = player === 1 ? 2 : 1;
                        setCurrentPlayer(next);
                        setMessage("");
                    }

                    return finalBoard;
                });

                setIsAnimating(false);
            }
        };

        // מתחילים את האנימציה
        step();
    };

    // מהלך של שחקן אנושי
    const handleHumanMove = (colIndex) => {
        if (winner) return;
        if (isComputerThinking || isAnimating) return;
        if (mode === "computer" && currentPlayer === 2) return; // בתור המחשב – המשתמש לא משחק

        const targetRow = findTargetRow(board, colIndex);
        if (targetRow === null) return; // עמודה מלאה

        startAnimatedDrop(currentPlayer, colIndex, targetRow);
    };

    // תור המחשב
    useEffect(() => {
        if (mode !== "computer") return;
        if (winner) return;
        if (currentPlayer !== 2) return;
        if (isAnimating) return; // אל תתחיל לחשוב בזמן אנימציה

        setIsComputerThinking(true);

        const timeoutId = setTimeout(() => {
            setIsComputerThinking(false);

            // עמודות חוקיות (שורה עליונה ריקה)
            const availableCols = [];
            for (let c = 0; c < cols; c++) {
                if (board[0][c] === null) {
                    availableCols.push(c);
                }
            }

            if (availableCols.length === 0) return;

            const randomCol =
                availableCols[Math.floor(Math.random() * availableCols.length)];

            const targetRow = findTargetRow(board, randomCol);
            if (targetRow === null) return;

            startAnimatedDrop(2, randomCol, targetRow);
        }, 800); // "זמן חשיבה" לפני בחירת עמודה

        return () => clearTimeout(timeoutId);
    }, [currentPlayer, mode, winner, board, cols, isAnimating]);

    const handleNewGameSameSettings = () => {
        setBoard(createEmptyBoard(rows, cols));
        setCurrentPlayer(1);
        setWinner(null);
        setMessage("");
        setIsComputerThinking(false);
        setIsAnimating(false);
    };

    const handleBackToConfig = () => {
        setScreen("config");
        setBoard(createEmptyBoard(rows, cols));
        setCurrentPlayer(1);
        setWinner(null);
        setMessage("");
        setIsComputerThinking(false);
        setIsAnimating(false);
    };

    const getPlayerLabel = (player) => {
        if (player === 1) return "שחקן 1";
        if (mode === "human") return "שחקן 2";
        return "המחשב";
    };

    const getPlayerColor = (player) => (player === 1 ? p1Color : p2Color);

    return (
        <div className="app">
            <h1 className="title">4 בשורה</h1>

            {screen === "config" && (
                <form className="config-panel" onSubmit={handleStartGame}>
                    <h2>הגדרת משחק</h2>

                    <div className="config-row">
                        <label>
                            מספר שורות (4–10):
                            <input
                                type="number"
                                min="4"
                                max="10"
                                value={rows}
                                onChange={(e) => setRows(e.target.value)}
                            />
                        </label>

                        <label>
                            מספר עמודות (4–10):
                            <input
                                type="number"
                                min="4"
                                max="10"
                                value={cols}
                                onChange={(e) => setCols(e.target.value)}
                            />
                        </label>
                    </div>

                    <div className="config-row">
                        <label>
                            מצב משחק:
                            <select value={mode} onChange={(e) => setMode(e.target.value)}>
                                <option value="human">שני שחקנים אנושיים</option>
                                <option value="computer">נגד המחשב</option>
                            </select>
                        </label>
                    </div>

                    <div className="config-row">
                        <label>
                            צבע שחקן 1:
                            <select
                                value={p1Color}
                                onChange={(e) => setP1Color(e.target.value)}
                            >
                                {COLOR_OPTIONS.map((c) => (
                                    <option key={c.value} value={c.value}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label>
                            צבע {mode === "human" ? "שחקן 2" : "המחשב"}:
                            <select
                                value={p2Color}
                                onChange={(e) => setP2Color(e.target.value)}
                            >
                                {COLOR_OPTIONS.map((c) => (
                                    <option key={c.value} value={c.value}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <button type="submit" className="primary-btn">
                        התחל משחק
                    </button>
                </form>
            )}

            {screen === "game" && (
                <>
                    <div className="status-bar">
                        {!winner && (
                            <div className="turn-indicator">
                                תור:{" "}
                                <span
                                    className="player-dot"
                                    style={{ backgroundColor: getPlayerColor(currentPlayer) }}
                                />
                                {getPlayerLabel(currentPlayer)}
                            </div>
                        )}

                        {isComputerThinking && (
                            <div className="thinking">המחשב חושב...</div>
                        )}

                        {winner && (
                            <div className="winner-message">
                                {winner === "draw" ? message : message}
                            </div>
                        )}
                    </div>

                    <div className="board">
                        {board.map((row, rowIndex) => (
                            <div key={rowIndex} className="board-row">
                                {row.map((cell, colIndex) => (
                                    <div
                                        key={colIndex}
                                        className="board-cell"
                                        onClick={() => handleHumanMove(colIndex)}
                                    >
                                        {cell && (
                                            <div
                                                className="disc"
                                                style={{ backgroundColor: getPlayerColor(cell) }}
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>

                    <div className="buttons-row">
                        <button
                            onClick={handleNewGameSameSettings}
                            className="secondary-btn"
                        >
                            משחק חדש (אותן הגדרות)
                        </button>
                        <button onClick={handleBackToConfig} className="secondary-btn">
                            חזרה להגדרות
                        </button>
                    </div>

                    {message && <div className="info-message">{message}</div>}
                </>
            )}
        </div>
    );
}
