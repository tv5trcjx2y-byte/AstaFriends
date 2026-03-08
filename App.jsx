import React, { useState, useEffect } from ‘react’;
import { Search, Plus, X, Coins, Clock, MapPin, Users, TrendingUp, BarChart3, Bell, LogOut } from ‘lucide-react’;

export default function AstaFriendsComplete() {
// State principale
const [currentUser, setCurrentUser] = useState(null);
const [screen, setScreen] = useState(‘register’); // register, lobby, game
const [users, setUsers] = useState([
{ id: 1, name: ‘Marco’, surname: ‘Rossi’, nickname: ‘MarcoX’, coins: 100, friends: [], pendingRequests: [] },
{ id: 2, name: ‘Anna’, surname: ‘Bianchi’, nickname: ‘AnnaBlue’, coins: 100, friends: [], pendingRequests: [] },
{ id: 3, name: ‘Luca’, surname: ‘Verdi’, nickname: ‘LucaV’, coins: 100, friends: [], pendingRequests: [] },
]);
const [registrationData, setRegistrationData] = useState({ name: ‘’, surname: ‘’, nickname: ‘’ });
const [friends, setFriends] = useState([]);
const [searchNickname, setSearchNickname] = useState(’’);
const [notifications, setNotifications] = useState([]);

// Stato asta
const [gameGroup, setGameGroup] = useState(null); // Gruppo di asta corrente
const [currentAuctionStep, setCurrentAuctionStep] = useState(0); // 0: Cosa, 1: Quando, 2: Chi
const [auctionSteps] = useState([‘Cosa faremo?’, ‘Quando?’, ‘Con chi?’]);
const [currentAuction, setCurrentAuction] = useState(null);
const [auctionBids, setAuctionBids] = useState({});
const [lastBidTime, setLastBidTime] = useState(null);
const [auctionWinner, setAuctionWinner] = useState(null);
const [auctionResults, setAuctionResults] = useState({ cosa: ‘’, quando: ‘’, chi: [] });
const [transitionTimer, setTransitionTimer] = useState(null);

// Creazione asta
const [creatingAuction, setCreatingAuction] = useState(false);
const [auctionMembers, setAuctionMembers] = useState([]);
const [searchForAuction, setSearchForAuction] = useState(’’);

// Registrazione
const handleRegister = () => {
if (registrationData.name && registrationData.surname && registrationData.nickname) {
const newUser = {
id: Date.now(),
name: registrationData.name,
surname: registrationData.surname,
nickname: registrationData.nickname,
coins: 100,
friends: [],
pendingRequests: []
};
setCurrentUser(newUser);
setUsers([…users, newUser]);
setScreen(‘lobby’);
}
};

// Ricerca e aggiunta amici
const handleSearchFriend = () => {
const found = users.find(u => u.nickname.toLowerCase() === searchNickname.toLowerCase() && u.id !== currentUser.id);
if (found) {
// Invia richiesta di amicizia
setUsers(users.map(u =>
u.id === found.id
? {…u, pendingRequests: […(u.pendingRequests || []), currentUser.id]}
: u
));
setNotifications([…notifications, {
id: Date.now(),
type: ‘friendRequest’,
from: currentUser.nickname,
fromId: currentUser.id,
message: `${currentUser.nickname} ti ha inviato una richiesta di amicizia!`
}]);
setSearchNickname(’’);
}
};

// Accetta richiesta amicizia
const acceptFriendRequest = (fromId) => {
const requester = users.find(u => u.id === fromId);
setFriends([…friends, requester]);
setUsers(users.map(u =>
u.id === currentUser.id
? {…u, pendingRequests: (u.pendingRequests || []).filter(id => id !== fromId)}
: u
));
};

// Crea asta - seleziona amici
const toggleAuctionMember = (friendId) => {
if (auctionMembers.includes(friendId)) {
setAuctionMembers(auctionMembers.filter(id => id !== friendId));
} else {
setAuctionMembers([…auctionMembers, friendId]);
}
};

// Ricerca persone per asta
const searchPersonForAuction = () => {
const found = users.find(u => u.nickname.toLowerCase() === searchForAuction.toLowerCase() && u.id !== currentUser.id);
if (found && !auctionMembers.includes(found.id)) {
// Invia invito asta
setNotifications([…notifications, {
id: Date.now(),
type: ‘auctionInvite’,
from: currentUser.nickname,
fromId: currentUser.id,
message: `${currentUser.nickname} ti invita a un'asta!`,
auctionMembers: […auctionMembers, found.id],
creatorId: currentUser.id
}]);
setSearchForAuction(’’);
}
};

// Accetta invito asta
const acceptAuctionInvite = (notification) => {
const group = {
id: Date.now(),
creator: notification.fromId,
members: notification.auctionMembers,
createdAt: new Date()
};
setGameGroup(group);
setScreen(‘game’);
generateAuction(group);
setNotifications(notifications.filter(n => n.id !== notification.id));
};

// Avvia asta
const startAuction = () => {
if (auctionMembers.length > 0) {
const group = {
id: Date.now(),
creator: currentUser.id,
members: […auctionMembers, currentUser.id],
createdAt: new Date()
};
setGameGroup(group);
setCreatingAuction(false);
setScreen(‘game’);
generateAuction(group);
}
};

// Genera asta per questo step
const generateAuction = (group) => {
const stepIndex = currentAuctionStep;
let auctionData = {};

```
if (stepIndex === 0) {
  // COSA FAREMO
  const activities = [
    { cosa: 'Cinema', icona: '🎬' },
    { cosa: 'Pizzeria', icona: '🍕' },
    { cosa: 'Parco', icona: '🌳' },
    { cosa: 'Palestra', icona: '💪' },
    { cosa: 'Karaoke', icona: '🎤' },
    { cosa: 'Beach', icona: '🏖️' },
    { cosa: 'Ristorante', icona: '🍽️' },
  ];
  const random = activities[Math.floor(Math.random() * activities.length)];
  auctionData = {
    id: Date.now(),
    step: 'cosa',
    title: `Cosa faremo?`,
    cosa: random.cosa,
    icona: random.icona,
    participants: group.members
  };
} else if (stepIndex === 1) {
  // QUANDO
  const times = ['18:00', '19:00', '20:00', '21:00', '22:00', '23:00'];
  const random = times[Math.floor(Math.random() * times.length)];
  auctionData = {
    id: Date.now(),
    step: 'quando',
    title: `Quando?`,
    quando: random,
    icona: '🕐',
    participants: group.members
  };
} else if (stepIndex === 2) {
  // CHI
  const groupFriends = group.members.map(id => users.find(u => u.id === id));
  auctionData = {
    id: Date.now(),
    step: 'chi',
    title: `Con chi?`,
    chi: groupFriends,
    icona: '👥',
    participants: group.members
  };
}

setCurrentAuction(auctionData);
setAuctionBids({});
setLastBidTime(null);
setAuctionWinner(null);
```

};

// Timer per l’asta (5 secondi)
useEffect(() => {
if (!currentAuction || auctionWinner || screen !== ‘game’) return;

```
const timer = setInterval(() => {
  if (lastBidTime && Date.now() - lastBidTime > 5000) {
    // Vince l'asta
    const bids = auctionBids;
    const maxBidder = Object.entries(bids).reduce((acc, [userId, amount]) => 
      !acc || amount > bids[acc] ? userId : acc
    , null);

    if (maxBidder) {
      declareWinner(parseInt(maxBidder));
    }
    clearInterval(timer);
  }
}, 500);

return () => clearInterval(timer);
```

}, [currentAuction, lastBidTime, auctionBids, auctionWinner, screen]);

// Piazza offerta
const placeBid = (coins) => {
if (!currentUser || coins <= 0) return;

```
const currentUserData = users.find(u => u.id === currentUser.id);
if (currentUserData.coins < coins) return;

setAuctionBids(prev => ({
  ...prev,
  [currentUser.id]: (prev[currentUser.id] || 0) + coins
}));

setLastBidTime(Date.now());

setUsers(users.map(u =>
  u.id === currentUser.id ? {...u, coins: u.coins - coins} : u
));

setCurrentUser({...currentUser, coins: currentUser.coins - coins});
```

};

// Dichiara vincitore
const declareWinner = (winnerId) => {
const winner = users.find(u => u.id === winnerId);
const totalSpent = auctionBids[winnerId] || 0;
const otherParticipants = gameGroup.members.filter(id => id !== winnerId);
const gainPerPerson = otherParticipants.length > 0 ? Math.floor(totalSpent / otherParticipants.length) : 0;

```
// Aggiorna risultato
if (currentAuctionStep === 0) {
  setAuctionResults({...auctionResults, cosa: currentAuction.cosa});
} else if (currentAuctionStep === 1) {
  setAuctionResults({...auctionResults, quando: currentAuction.quando});
} else if (currentAuctionStep === 2) {
  setAuctionResults({...auctionResults, chi: currentAuction.chi});
}

setAuctionWinner({ winner, totalSpent, gainPerPerson, otherParticipants });

// Aggiorna monete
setUsers(users.map(u => {
  if (u.id === winnerId) {
    return {...u, coins: u.coins - totalSpent};
  } else if (otherParticipants.includes(u.id)) {
    return {...u, coins: u.coins + gainPerPerson};
  }
  return u;
}));

// Timer 30 secondi poi prossima asta
setTimeout(() => {
  if (currentAuctionStep < 2) {
    setCurrentAuctionStep(currentAuctionStep + 1);
    setAuctionWinner(null);
    generateAuction(gameGroup);
  } else {
    // Fine aste
    setScreen('lobby');
    setGameGroup(null);
    setCurrentAuctionStep(0);
  }
}, 30000); // 30 secondi
```

};

// Schermata registrazione
if (screen === ‘register’) {
return (
<div className="min-h-screen bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 flex items-center justify-center p-4">
<div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
<h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600 mb-2">
🎪 ASTA FRIENDS
</h1>
<p className="text-gray-600 mb-8 text-sm">Gioca, offri monete, vinci esperienze!</p>

```
      <div className="space-y-4">
        <input
          type="text"
          placeholder="Nome"
          value={registrationData.name}
          onChange={(e) => setRegistrationData({...registrationData, name: e.target.value})}
          className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-600 transition"
        />
        <input
          type="text"
          placeholder="Cognome"
          value={registrationData.surname}
          onChange={(e) => setRegistrationData({...registrationData, surname: e.target.value})}
          className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-600 transition"
        />
        <input
          type="text"
          placeholder="Nickname (es: ToMic92)"
          value={registrationData.nickname}
          onChange={(e) => setRegistrationData({...registrationData, nickname: e.target.value})}
          className="w-full px-4 py-3 border-2 border-purple-200 rounded-xl focus:outline-none focus:border-purple-600 transition"
        />
        <button
          onClick={handleRegister}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-xl font-bold hover:shadow-lg transition transform hover:scale-105"
        >
          Inizia a Giocare 🎮
        </button>
      </div>
    </div>
  </div>
);
```

}

// Schermata Lobby
if (screen === ‘lobby’) {
const currentUserData = users.find(u => u.id === currentUser.id);
const pendingFriendRequests = (currentUserData?.pendingRequests || []).map(id => users.find(u => u.id === id));

```
return (
  <div className="min-h-screen bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600">
    {/* Header */}
    <div className="bg-gradient-to-r from-purple-700 to-blue-700 text-white p-6 shadow-lg sticky top-0 z-10">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <h1 className="text-4xl font-black">🎪 ASTA FRIENDS</h1>
        <div className="flex gap-4 items-center">
          <button
            onClick={() => setScreen('register')}
            className="bg-white text-purple-600 px-4 py-2 rounded-lg font-bold hover:bg-gray-100 transition flex items-center gap-2"
          >
            <LogOut className="w-5 h-5" /> Logout
          </button>
          <div className="text-right">
            <p className="font-bold">{currentUser.nickname}</p>
            <p className="flex items-center gap-1 text-lg"><Coins className="w-5 h-5" /> {currentUserData?.coins || 100}</p>
          </div>
        </div>
      </div>
    </div>

    {/* Notifiche */}
    {notifications.length > 0 && (
      <div className="bg-red-500 text-white p-4 shadow-lg">
        <div className="max-w-6xl mx-auto">
          {notifications.map(notif => (
            <div key={notif.id} className="bg-red-600 rounded-lg p-4 mb-2 flex justify-between items-center">
              <div>
                <p className="font-bold text-lg">{notif.message}</p>
              </div>
              {notif.type === 'friendRequest' && (
                <button
                  onClick={() => acceptFriendRequest(notif.fromId)}
                  className="bg-white text-red-600 px-4 py-2 rounded font-bold hover:bg-gray-100"
                >
                  Accetta
                </button>
              )}
              {notif.type === 'auctionInvite' && (
                <button
                  onClick={() => acceptAuctionInvite(notif)}
                  className="bg-white text-red-600 px-4 py-2 rounded font-bold hover:bg-gray-100"
                >
                  Unisciti
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    )}

    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Sezione Amici */}
      <div className="bg-white rounded-2xl p-6 shadow-xl">
        <h2 className="text-2xl font-black text-purple-600 mb-4 flex items-center gap-2">
          <Users className="w-6 h-6" /> I Tuoi Amici
        </h2>

        {/* Richieste in sospeso */}
        {pendingFriendRequests.length > 0 && (
          <div className="mb-6 p-4 bg-yellow-100 rounded-xl">
            <p className="font-bold text-yellow-900 mb-2">Richieste di amicizia:</p>
            {pendingFriendRequests.map(user => (
              <div key={user.id} className="flex justify-between items-center mb-2">
                <span className="font-semibold">{user.nickname}</span>
                <button
                  onClick={() => acceptFriendRequest(user.id)}
                  className="bg-green-600 text-white px-3 py-1 rounded text-sm font-bold hover:bg-green-700"
                >
                  Accetta
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Ricerca amici */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Cerca nickname (es: AnnaBlue)"
            value={searchNickname}
            onChange={(e) => setSearchNickname(e.target.value)}
            className="flex-1 px-4 py-2 border-2 border-purple-200 rounded-lg focus:outline-none focus:border-purple-600"
          />
          <button
            onClick={handleSearchFriend}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:shadow-lg transition flex items-center gap-2"
          >
            <Search className="w-4 h-4" /> Cerca
          </button>
        </div>

        {/* Lista amici */}
        <div className="flex flex-wrap gap-3">
          {friends.length === 0 ? (
            <p className="text-gray-500 w-full">Non hai amici ancora. Cercane uno!</p>
          ) : (
            friends.map(friend => (
              <div key={friend.id} className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl p-3">
                <p className="font-bold text-purple-900">{friend.name}</p>
                <p className="text-sm text-purple-700">@{friend.nickname}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Crea Asta */}
      {!creatingAuction ? (
        <button
          onClick={() => setCreatingAuction(true)}
          disabled={friends.length === 0}
          className={`w-full py-4 rounded-xl font-black text-lg transition transform hover:scale-105 ${
            friends.length > 0
              ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-lg'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          🎯 CREA ASTA
        </button>
      ) : (
        <div className="bg-white rounded-2xl p-6 shadow-xl">
          <h2 className="text-2xl font-black text-purple-600 mb-4 flex items-center gap-2">
            <Plus className="w-6 h-6" /> Seleziona Amici
          </h2>

          <div className="space-y-2 mb-4">
            {friends.map(friend => (
              <label key={friend.id} className="flex items-center gap-3 p-2 border-2 border-purple-100 rounded-lg hover:bg-purple-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={auctionMembers.includes(friend.id)}
                  onChange={() => toggleAuctionMember(friend.id)}
                  className="w-4 h-4 text-purple-600"
                />
                <span className="font-semibold">{friend.nickname}</span>
              </label>
            ))}
          </div>

          {/* Ricerca persona */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Cerca persona per invitarla"
              value={searchForAuction}
              onChange={(e) => setSearchForAuction(e.target.value)}
              className="flex-1 px-4 py-2 border-2 border-purple-200 rounded-lg focus:outline-none focus:border-purple-600"
            />
            <button
              onClick={searchPersonForAuction}
              className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:shadow-lg transition"
            >
              Invita
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setCreatingAuction(false)}
              className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg font-bold hover:bg-gray-400 transition"
            >
              Annulla
            </button>
            <button
              onClick={startAuction}
              disabled={auctionMembers.length === 0}
              className={`flex-1 py-2 rounded-lg font-bold transition ${
                auctionMembers.length > 0
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Crea Asta
            </button>
          </div>
        </div>
      )}
    </div>
  </div>
);
```

}

// Schermata Gioco
if (screen === ‘game’ && currentAuction) {
const currentUserData = users.find(u => u.id === currentUser.id);
const bids = auctionBids;
const maxBid = Math.max(…Object.values(bids), 0);
const maxBidder = Object.entries(bids).find(([_, amount]) => amount === maxBid)?.[0];

```
if (auctionWinner) {
  const { winner, totalSpent, gainPerPerson, otherParticipants } = auctionWinner;
  const nextStepText = currentAuctionStep === 0 ? 'Quando?' : currentAuctionStep === 1 ? 'Con chi?' : 'Fine';

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-400 via-purple-600 to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md text-center">
        <h1 className="text-5xl mb-4">🏆</h1>
        <h2 className="text-3xl font-black text-purple-600 mb-4">{winner.nickname.toUpperCase()} VINCE!</h2>
        
        <div className="bg-red-100 rounded-xl p-4 mb-4">
          <p className="text-gray-700 text-sm mb-2">Ha speso 💸</p>
          <p className="text-3xl font-black text-red-600">{totalSpent} 💰</p>
        </div>

        <div className="bg-green-100 rounded-xl p-4 mb-4">
          <p className="text-gray-700 text-sm mb-2">Gli altri guadagnano</p>
          <p className="text-2xl font-black text-green-600">+{gainPerPerson} 💰</p>
        </div>

        <p className="text-gray-600 mt-4">Prossimo: {nextStepText} tra 30 secondi...</p>
      </div>
    </div>
  );
}

return (
  <div className="min-h-screen bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600">
    <div className="bg-gradient-to-r from-purple-700 to-blue-700 text-white p-6 shadow-lg sticky top-0 z-10">
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <div>
          <p className="text-lg font-bold">{auctionSteps[currentAuctionStep]}</p>
          <p className="text-sm opacity-90">Asta {currentAuctionStep + 1} di 3</p>
        </div>
        <div className="text-right">
          <p className="font-bold">{currentUser.nickname}</p>
          <p className="flex items-center gap-1"><Coins className="w-5 h-5" /> {currentUserData.coins}</p>
        </div>
      </div>
    </div>

    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-2xl p-8 shadow-2xl">
        <h2 className="text-4xl font-black text-center mb-8 text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600">
          {currentAuction.icona} {currentAuction.cosa || currentAuction.quando || 'Scegli'}
        </h2>

        {/* Offerte */}
        <div className="mb-8 p-4 bg-gray-100 rounded-xl">
          <p className="font-bold text-gray-700 mb-3">💰 Offerte Attuali</p>
          {Object.keys(bids).length === 0 ? (
            <p className="text-gray-500 text-sm">Nessuna offerta...</p>
          ) : (
            <div className="space-y-2">
              {Object.entries(bids).map(([userId, amount]) => {
                const bidder = users.find(u => u.id === parseInt(userId));
                const isHighest = userId === maxBidder;
                return (
                  <div key={userId} className={`flex justify-between p-2 rounded ${isHighest ? 'bg-yellow-200 border-2 border-yellow-400' : 'bg-white'}`}>
                    <span className="font-semibold">{bidder?.nickname}</span>
                    <span className={`font-black text-lg ${isHighest ? 'text-yellow-700' : ''}`}>{amount} 💰</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pulsanti */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {[5, 10, 20, 30].map(amount => (
            <button
              key={amount}
              onClick={() => placeBid(amount)}
              disabled={currentUserData.coins < amount}
              className={`py-3 rounded-lg font-bold transition ${
                currentUserData.coins >= amount
                  ? 'bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:shadow-lg'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              +{amount} 💰
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Custom"
            id="customBid"
            min="1"
            max={currentUserData.coins}
            className="flex-1 px-4 py-3 border-2 border-purple-200 rounded-lg focus:outline-none focus:border-purple-600"
          />
          <button
            onClick={() => {
              const input = document.getElementById('customBid');
              const amount = parseInt(input.value);
              if (amount > 0 && amount <= currentUserData.coins) {
                placeBid(amount);
                input.value = '';
              }
            }}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:shadow-lg transition"
          >
            Offri 🎯
          </button>
        </div>
      </div>
    </div>
  </div>
);
```

}
}
