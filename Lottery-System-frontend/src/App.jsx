
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DrawProvider } from './context/DrawContext';
import { TicketProvider } from './context/TicketContext';
import { router } from './routes';

function App() {
  return (
    <AuthProvider>
      <DrawProvider>
        <TicketProvider>
          <RouterProvider router={router} />
        </TicketProvider>
      </DrawProvider>
    </AuthProvider>
  );
}

export default App;