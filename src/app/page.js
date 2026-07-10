"use client";

import { useState, useEffect, useMemo } from "react";

export default function Home() {
  // Session & Login States
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentClass, setCurrentClass] = useState("");
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  
  // App Logic States
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  
  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const months = ["T9", "T10", "T11", "T12", "T1", "T2", "T3", "T4", "T5"];

  // Show Toast Helper
  const showToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Restore session on mount
  useEffect(() => {
    const savedClass = sessionStorage.getItem("lop");
    if (savedClass) {
      setCurrentClass(savedClass);
      setIsLoggedIn(true);
    }
  }, []);

  // Fetch Student List whenever class is set and logged in
  useEffect(() => {
    if (isLoggedIn && currentClass) {
      loadStudentList(currentClass);
    }
  }, [isLoggedIn, currentClass]);

  // Load students and fee data
  const loadStudentList = async (className) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/students?lop=${encodeURIComponent(className)}`);
      if (!response.ok) {
        throw new Error("Failed to fetch students");
      }
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error(error);
      showToast("Lỗi khi tải danh sách học sinh!", "error");
    } finally {
      setLoading(false);
    }
  };

  // Handle Login submission
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!user.trim() || !pass.trim()) {
      showToast("Vui lòng nhập đầy đủ thông tin!", "error");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user, pass }),
      });

      const res = await response.json();

      if (response.ok && res.status === "success") {
        sessionStorage.setItem("lop", res.lop);
        setCurrentClass(res.lop);
        setIsLoggedIn(true);
        showToast("Đăng nhập thành công!");
      } else {
        showToast(res.message || "Sai tài khoản hoặc mật khẩu!", "error");
      }
    } catch (error) {
      console.error(error);
      showToast("Lỗi kết nối máy chủ!", "error");
    } finally {
      setLoading(false);
    }
  };

  // Logout Handler
  const handleLogout = () => {
    sessionStorage.removeItem("lop");
    setIsLoggedIn(false);
    setCurrentClass("");
    setStudents([]);
    setUser("");
    setPass("");
    showToast("Đã đăng xuất!");
  };

  // Toggle single cell payment status (2000 VND or 0)
  const handleCellChange = (studentId, colIndex, checked) => {
    setStudents((prevStudents) =>
      prevStudents.map((s) => {
        if (s.id === studentId) {
          const updatedFees = { ...s.fees };
          updatedFees[colIndex] = checked ? 2000 : 0;
          return { ...s, fees: updatedFees };
        }
        return s;
      })
    );
  };

  // Toggle entire month column for all students
  const handleHeaderToggle = (colIndex, checked) => {
    setStudents((prevStudents) =>
      prevStudents.map((s) => {
        const updatedFees = { ...s.fees };
        updatedFees[colIndex] = checked ? 2000 : 0;
        return { ...s, fees: updatedFees };
      })
    );
  };

  // Helper to determine if a header checkbox should be checked (all students paid for this month)
  const isHeaderChecked = (colIndex) => {
    if (students.length === 0) return false;
    return students.every((s) => s.fees[colIndex] === 2000);
  };

  // Save payments back to Google Sheets
  const handleSave = async () => {
    setSaveLoading(true);
    try {
      const response = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lop: currentClass,
          data: students.map((s) => ({
            id: s.id,
            name: s.name,
            fees: Object.values(s.fees),
          })),
        }),
      });

      const res = await response.json();

      if (response.ok && res.status === "success") {
        showToast("Lưu dữ liệu thành công!");
      } else {
        showToast(res.message || "Lỗi khi lưu dữ liệu!", "error");
      }
    } catch (error) {
      console.error(error);
      showToast("Lỗi kết nối máy chủ khi lưu!", "error");
    } finally {
      setSaveLoading(false);
    }
  };

  // Dashboard calculations memoized
  const stats = useMemo(() => {
    const totalStudents = students.length;
    let totalCollected = 0;
    let totalPossible = totalStudents * 9 * 2000;
    
    students.forEach((s) => {
      Object.values(s.fees).forEach((fee) => {
        totalCollected += fee;
      });
    });

    const paymentRate = totalPossible > 0 ? Math.round((totalCollected / totalPossible) * 100) : 0;

    return {
      totalStudents,
      totalCollected,
      paymentRate,
    };
  }, [students]);

  // Compute total fees for a single student row
  const calculateStudentTotal = (studentFees) => {
    return Object.values(studentFees).reduce((a, b) => a + b, 0);
  };

  return (
    <div className="app-container">
      {/* Toast notifications */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            {toast.type === "success" ? "✓" : "⚠"} {toast.message}
          </div>
        ))}
      </div>

      {/* Loading Overlay */}
      {(loading || saveLoading) && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}

      {/* Header bar */}
      <header className="navbar glass-panel">
        <div className="navbar-brand">
          <span>💼</span> Quản lý Đoàn phí
        </div>
        {isLoggedIn && (
          <div className="user-badge">
            <span className="badge">Lớp: {currentClass}</span>
            <button className="btn btn-outline" onClick={handleLogout} style={{ padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}>
              Đăng xuất
            </button>
          </div>
        )}
      </header>

      {/* Main content body */}
      {!isLoggedIn ? (
        <div className="login-wrapper">
          <div className="login-card glass-panel">
            <div className="login-header">
              <h1>Đăng nhập Bí thư</h1>
              <p>Hệ thống quản lý đóng đoàn phí chi đoàn</p>
            </div>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="user">Tên tài khoản</label>
                <input
                  type="text"
                  id="user"
                  className="form-input"
                  placeholder="Nhập tên đăng nhập"
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label htmlFor="pass">Mật khẩu</label>
                <input
                  type="password"
                  id="pass"
                  className="form-input"
                  placeholder="Nhập mật khẩu"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  disabled={loading}
                />
              </div>
              <button type="submit" className="btn btn-primary w-100" style={{ marginTop: "1rem" }} disabled={loading}>
                Đăng nhập
              </button>
            </form>
          </div>
        </div>
      ) : (
        <main className="dashboard-wrapper">
          {/* Stats summary cards */}
          <div className="stats-grid">
            <div className="stat-card glass-panel">
              <span className="stat-label">Sĩ số lớp</span>
              <span className="stat-value">{stats.totalStudents} học sinh</span>
            </div>
            <div className="stat-card glass-panel">
              <span className="stat-label">Tổng quỹ thu được</span>
              <span className="stat-value">{stats.totalCollected.toLocaleString("vi-VN")} đ</span>
            </div>
            <div className="stat-card glass-panel">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span className="stat-label">Tỷ lệ hoàn thành</span>
                <span className="stat-value" style={{ fontSize: "1.25rem" }}>{stats.paymentRate}%</span>
              </div>
              <div className="stat-progress-bar">
                <div className="stat-progress-fill" style={{ width: `${stats.paymentRate}%` }}></div>
              </div>
            </div>
          </div>

          {/* Table Card */}
          <div className="table-card glass-panel">
            <div className="table-header-bar">
              <div className="table-title">Danh sách đóng đoàn phí</div>
              <button 
                className="btn btn-success" 
                onClick={handleSave} 
                disabled={saveLoading || students.length === 0}
              >
                💾 {saveLoading ? "Đang lưu..." : "Lưu toàn bộ"}
              </button>
            </div>

            <div className="table-responsive">
              {students.length === 0 && !loading ? (
                <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-secondary)" }}>
                  Không tìm thấy học sinh nào cho lớp này.
                </div>
              ) : (
                <table className="fees-table">
                  <thead>
                    <tr>
                      <th>Học sinh</th>
                      {months.map((m, i) => (
                        <th key={m} className="checkbox-cell">
                          <div>{m}</div>
                          <label className="custom-checkbox">
                            <input
                              type="checkbox"
                              checked={isHeaderChecked(i)}
                              onChange={(e) => handleHeaderToggle(i, e.target.checked)}
                            />
                            <span className="checkmark"></span>
                          </label>
                        </th>
                      ))}
                      <th className="total-header">Tổng cộng</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => {
                      const studentTotal = calculateStudentTotal(student.fees);
                      return (
                        <tr key={student.id}>
                          <td>{student.name}</td>
                          {months.map((m, i) => (
                            <td key={`${student.id}-${m}`} className="checkbox-cell">
                              <label className="custom-checkbox">
                                <input
                                  type="checkbox"
                                  checked={student.fees[i] === 2000}
                                  onChange={(e) => handleCellChange(student.id, i, e.target.checked)}
                                />
                                <span className="checkmark"></span>
                              </label>
                            </td>
                          ))}
                          <td className="total-cell">
                            {studentTotal.toLocaleString("vi-VN")} đ
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            <div className="action-bar">
              <button 
                className="btn btn-success" 
                onClick={handleSave} 
                disabled={saveLoading || students.length === 0}
              >
                💾 {saveLoading ? "Đang lưu..." : "Lưu toàn bộ"}
              </button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
