import {BrowserRouter as Router, Routes, Route, Link, useLocation} from "react-router-dom";
import {TransitionGroup, CSSTransition} from "react-transition-group";
import {Ssgoi} from "@ssgoi/react";
import {slide} from "@ssgoi/core";
import {useRef} from "react";
import "./App.css";

// SSGOI Pages
import SsgoiFirst from "./pages/SsgoiFirst";
import SsgoiSecond from "./pages/SsgoiSecond";

// RTG Pages
import RtgFirst from "./pages/RtgFirst";
import RtgSecond from "./pages/RtgSecond";

// Performance Monitor
import PerformanceMonitor from "./components/PerformanceMonitor";
import PerformanceTester from "./components/PerformanceTester";

function AppContent() {
    const location = useLocation();
    const nodeRef = useRef(null);

    return (
        <div className="app">
            <nav className="nav">
                <div className="nav-section">
                    <h3>SSGOI</h3>
                    <Link to="/ssgoi-first" className="nav-link">
                        SSGOI First
                    </Link>
                    <Link to="/ssgoi-second" className="nav-link">
                        SSGOI Second
                    </Link>
                </div>
                <div className="nav-section">
                    <h3>React Transition Group</h3>
                    <Link to="/rtg-first" className="nav-link">
                        RTG First
                    </Link>
                    <Link to="/rtg-second" className="nav-link">
                        RTG Second
                    </Link>
                </div>
            </nav>

            <PerformanceMonitor />
            <PerformanceTester />

            <main className="main-content">
                {/* RTG Routes with TransitionGroup */}
                {location.pathname.startsWith('/rtg') ? (
                    <TransitionGroup>
                        <CSSTransition
                            key={location.pathname}
                            nodeRef={nodeRef}
                            timeout={300}
                            classNames="rtg-page"
                        >
                            <div ref={nodeRef}>
                                    <Routes location={location}>
                                        <Route path="/rtg-first" element={<RtgFirst />} />
                                        <Route path="/rtg-second" element={<RtgSecond />} />
                                    </Routes>
                                </div>
                            </div>
                        </CSSTransition>
                    </TransitionGroup>
                ) : (
                    /* SSGOI Routes and other routes */
                    <Routes>
                        <Route
                            path="/"
                            element={
                                <div className="home">
                                    <h1>Performance Comparison</h1>
                                    <p>SSGOI vs React Transition Group</p>
                                    <div className="instructions">
                                        <h3>테스트 방법:</h3>
                                        <ol>
                                            <li>상단 네비게이션에서 각 페이지로 이동</li>
                                            <li>성능 모니터에서 메모리 사용량 및 렌더링 시간 확인</li>
                                            <li>브라우저 개발자 도구의 Performance 탭으로 상세 분석</li>
                                        </ol>
                                    </div>
                                </div>
                            }
                        />

                        {/* SSGOI Routes */}
                        <Route
                            path="/ssgoi-first"
                            element={
                                <Ssgoi
                                    config={{
                                        transitions: [
                                            {
                                                from: "/ssgoi-first",
                                                to: "/ssgoi-second",
                                                transition: slide({ direction: "left" }),
                                                symmetric: true
                                            }
                                        ],
                                        defaultTransition: slide({ direction: "left" })
                                    }}
                                >
                                    <SsgoiFirst />
                                </Ssgoi>
                            }
                        />
                        <Route
                            path="/ssgoi-second"
                            element={
                                <Ssgoi
                                    config={{
                                        transitions: [
                                            {
                                                from: "/ssgoi-second",
                                                to: "/ssgoi-first",
                                                transition: slide({ direction: "right" }),
                                                symmetric: true
                                            }
                                        ],
                                        defaultTransition: slide({ direction: "right" })
                                    }}
                                >
                                    <SsgoiSecond />
                                </Ssgoi>
                            }
                        />
                    </Routes>
                )}
            </main>
        </div>
    );
}

function App() {
    return (
        <Router>
            <AppContent />
        </Router>
    );
}

export default App;
