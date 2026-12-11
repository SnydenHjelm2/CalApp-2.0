//ROUTER
import { router } from "./core/router/router.js";

//API
import { apiRequest } from "./services/api.js";

//STORE
import { store } from "./core/store/store.js";
import { EVENTS } from "./core/store/events.js";

//PUBSUB
import { PubSub } from "./core/store/pubsub.js";
import { LoginRegister } from "./views/login-register/login-register.js";

//APP NAV
import { AppRoot } from "./views/app/ApptRoot.js";
import { BottomNav } from "./components/BottomNav/BottomNav.js";
import { TopBar } from "./components/TopBar/TopBar.js";
import { FilterBar } from "/components/FilterBar/FilterBar.js";

//POPUP components
import { PopUp } from "./views/PopUP/PopUp.js"
import { EventEdit } from "./components/popups/Event-edit/EventEdit.js"
import { EventCard } from "./components/popups/Event-card/EventCard.js"


//VIEW components
import { homeView } from "./views/Home/homeView.js";
import { SearchView } from "./views/Search/SearchView.js";
import { MessagesView } from "./views/MessagesView/MessagesView.js";


//COMPONENTS 
import { EventList } from "./components/eventList/eventList.js";
import { ButtonWithText } from "./components/buttons/button-with-text.js";
import { ButtonWithIcon } from "./components/buttons/button-with-icon.js";
import { Card } from "./components/cardCE/cardCE.js";
import { TextField } from "./components/text-field/TextField.js";
import { noResultsFound } from "./components/noResultsFound/noResultsFound.js";
import { ConvoList } from "./components/ConvoList/ConvoList.js";
import { ConvoCard } from "./components/convoCard/ConvoCard.js";

//SEARCH
import { SearchBar } from "./components/SearchBar/SearchBar.js";


const appRoot = document.createElement("app-root");
document.body.appendChild(appRoot);

router.driver();