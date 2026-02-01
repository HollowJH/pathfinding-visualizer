import './App.css'
import Grid from './components/Grid'
import Legend from './components/Legend'

function App() {
  return (
    <div className="app">
      <h1>Pathfinding & Maze Visualizer</h1>
      <Legend />
      <Grid />
    </div>
  )
}

export default App
