import './App.css'
import Grid from './components/Grid'
import Legend from './components/Legend'

function App() {
  return (
    <div className="app">
      <h1>A* Pathfinding Visualizer</h1>
      <Legend />
      <Grid />
    </div>
  )
}

export default App
