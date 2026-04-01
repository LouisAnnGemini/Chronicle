/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import CalendarView from './pages/CalendarView';
import CharacterHub from './pages/CharacterHub';
import Inbox from './pages/Inbox';
import Works from './pages/Works';
import WorkDetails from './pages/WorkDetails';
import Editor from './pages/Editor';
import Settings from './pages/Settings';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<CalendarView />} />
          <Route path="characters" element={<CharacterHub />} />
          <Route path="inbox" element={<Inbox />} />
          <Route path="works" element={<Works />} />
          <Route path="works/:id" element={<WorkDetails />} />
          <Route path="editor/:id" element={<Editor />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
}
