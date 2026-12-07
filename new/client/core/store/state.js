export const state = {
    //Includes the logged-in user id, name and email
    user: {
        id: "",
        name: "",
        email: ""
    },

    //Includes user-objects of all users that the logged-in user is in a calendar with, 
    // and has a connection in users_users with
    users: [
        
    ],

    //Includes users_users connection-objects. Used to check blocked / friends
    users_users: [

    ],

    //Includes calendar-object of all calendar the logged-in user is a member of.
    calendars: [
        // {
        //     "id": "673a1f8b2c4d1",
        //     "name": "Plan B",
        //     "description": "Plan B Malmö is an independent venue for concerts, club nights, festivals and cultural events in Malmö.",
        //     "isPublic": 1,
        //     "isDeleted": 0
        // },
        //...
    ],

    //Includes users_calendars connection-objects. 
    // All connections that belong to the calendars in "calendars"-key
    users_calendars: [

    ],

    //Includes event-objects.
    //All events that exist in calendars in "calendars"-key.
    events: [
        // {
        //     "id": "69000000000b6",
        //     "name": "Music and Ideas Evening",
        //     "description": "Share original music and discuss influences, techniques, and creative process.",
        //     "date": "2027-05-31",
        //     "time": "14:00",
        //     "location": "Northside Community Space",
        //     "calId": "673a1f8b2c4dd",
        //     "tags": ""
        // }
        //...
    ],

    //Includes users_events connection-objects. 
    //All users that have a connection to all events in "events"-key
    users_events: [

    ],

    //Includes cal_msgs-objects.
    //All messages in all cals in "calendars"-key
    cal_msgs: [
        //msg-objects...
    ],

    //Includes priv_msgs-objects.
    //All private messages for logged-in user.
    priv_msgs: [
        //msg-objects...
    ]
    
}