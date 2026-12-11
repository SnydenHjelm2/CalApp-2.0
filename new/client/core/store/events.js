export const EVENTS = {
    API: {
        REQUEST: {
            SENT: "api::request::sent",
            NETWORK_ERROR: "api::request::networkerror"
        },

        RESPONSE: {
            RECEIVED: {
                SUCCESS: "api::response::received::success",
                FAILED: "api::response::received::failed"
            }
        }
    },
    VIEW: {
        HOME: "view::home",
        CALS: "view::cals",
        SEARCH: "view::search",
        CHAT: "view::chat",
        PROFILE: "view::profile"
    },
    SUBVIEW: {
        CONVO: "subview::convo",
        PEOPLE: "subview::people"

    },
    POPUP: {
        OPEN: {
            EVENT: "popup::open::event",
            EDIT_EVENT: "popup::open::editevent",
            CANCEL_EVENT: "popup::open::cancelevent",
            INVITE_PEOPLE: "popup::open::invitetoevent",
            NEW_EVENT: "popup::open::newevent",
            CAL: "popup::open::cal"
        },
        CLOSE: {
            EVENT: "popup::close::event",
            NEW_EVENT: "popup::close::newevent",
            EDIT_EVENT: "popup::close::editevent",
            CAL: "popup::close::cal"
        }
    },

    AUTH: {
        LOGIN: {
            SUCCESS: "auth::login::success",
            FAILED: "auth::login::failed",
            PENDING: "auth::login::pending",
            START: "auth::login::start"
        },
        REGISTER: {
            SUCCESS: "auth::register::success",
            FAILED: "auth::register::failed",
            PENDING: "auth::register::pending",
            START: "auth::register::start",
        },
        LOGOUT: "auth::logout"
    },

    FILTER: {       // Används för <filter-bar>
        HOME: {
            UPCOMING: "filter::home::upcoming",
            INVITED: "filter::home::invited",
            HOSTING: "filter::home::hosting",
        },
        CALS: {
            ALL: "filter::cals::all",
            PRIVATE: "filter::cals::private",
            PUBLIC: "filter::cals::public"
        },
        SEARCH: {
            EVENT: "filter::search::event",
            CAL: "filter::search::cal",
            USER: "filter::search::user",
        },
        CHAT: {
            ALL: "filter::chat::all",
            DM: "filter::chat::dm",
            CAL: "filter::chat::cal"
        },
        PEOPLE: {
            FRIENDS: "filter::people::friends",
            BLOCKED: "filter::people::blocked",
            REQUEST: "filter::people::request"
        }
    },
    
    EVENT_LIST: {
        HOME: {
            FILTER: "event-list::home::filter"
        }
    },

    COMPONENT: {
        LOGIN_REGISTER: {
            NAVIGATE: {
                LOGIN: "component::login-register::navigate::login",
                REGISTER: "component::login-register::navigate::register",
            }
        },
        CONVO_CARD: {
            CREATED: "component::convo-card::created"
        }
    },
    SEARCH: {
        CALENDARS: "search::calendars",
        EVENTS: "search::events",
        USERS: "search::users",
        RESULT: {
            CALENDARS: "search::result::calendars",
            EVENTS: "search::result::events",
            USERS: "search::result::users"
        }

    },

    BUTTON: {
        USER: {
            ADD: "button::user::add",
            REMOVE: "button::user::remove"
        },
        CALENDAR: {
            LEAVE: "button::calendar::leave",
            JOIN: "button::calendar::join",
        }
    }
}