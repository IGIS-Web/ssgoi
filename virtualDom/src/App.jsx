import {BrowserRouter as Router, Routes, Route, Link, useLocation} from "react-router-dom";
import {AnimatePresence, motion} from "framer-motion";
import "./App.css";

// 페이지 컴포넌트들
function HomePage() {
    return (
        <motion.div className="page" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} transition={{duration: 0.5}}>
            <h1>🏠 Home Page</h1>
            <p>이것은 홈페이지입니다. 가상 DOM을 지키면서 페이드 애니메이션이 적용됩니다.</p>
            <div className="content-box">
                <h3>가상 DOM 원칙 준수</h3>
                <ul>
                    <li>✅ 직접적인 DOM 조작 없음</li>
                    <li>✅ React 상태 기반 렌더링</li>
                    <li>✅ 가상 DOM을 통한 업데이트</li>
                </ul>
            </div>
        </motion.div>
    );
}

function AboutPage() {
    return (
        <motion.div className="page" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} transition={{duration: 0.5}}>
            <h1>📖 About Page</h1>
            <p>이것은 소개페이지입니다. SSGOI와 달리 DOM 복제 없이 구현되었습니다.</p>
            <div className="content-box">
                <h3>구현 방식</h3>
                <ul>
                    <li>🎭 Framer Motion 사용</li>
                    <li>🔄 React Router로 라우팅</li>
                    <li>✨ 순수한 상태 기반 애니메이션</li>
                </ul>
            </div>
        </motion.div>
    );
}

function ContactPage() {
    return (
        <motion.div className="page" initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}} transition={{duration: 0.5}}>
            <h1>📞 Contact Page</h1>
            <p>이것은 연락처페이지입니다. 모든 전환이 가상 DOM을 통해 처리됩니다.</p>
            <div className="content-box">
                <h3>장점</h3>
                <ul>
                    <li>🛡️ React 패러다임 준수</li>
                    <li>🐛 예상치 못한 버그 방지</li>
                    <li>🔧 유지보수 용이성</li>
                </ul>
            </div>
        </motion.div>
    );
}

// 애니메이션 래퍼 컴포넌트
function AnimatedRoutes() {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
            </Routes>
        </AnimatePresence>
    );
}

function App() {
    return (
        <Router>
            <div className="app">
                <nav className="navigation">
                    <h2>🎨 Virtual DOM Page Transitions</h2>
                    <div className="nav-links">
                        <Link to="/" className="nav-link">
                            Home
                        </Link>
                        <Link to="/about" className="nav-link">
                            About
                        </Link>
                        <Link to="/contact" className="nav-link">
                            Contact
                        </Link>
                    </div>
                </nav>

                <main className="main-content">
                    <AnimatedRoutes />
                </main>

                <footer className="footer">
                    <p>✨ 가상 DOM을 지키면서 구현한 페이지 전환 애니메이션</p>
                </footer>
            </div>
        </Router>
    );
}

export default App;
