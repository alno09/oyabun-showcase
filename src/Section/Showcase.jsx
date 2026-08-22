import React, { useState, useEffect, useCallback } from 'react';
import { Printer, Scan, MonitorDot } from 'lucide-react';

const Showcase = () => {
  const [kioskState, setKioskState] = useState('home'); // home, menu, checkout, payment, complete
  const [cart, setCart] = useState([]);
  const [isPrinting, setIsPrinting] = useState(false);
  const [receiptPrinted, setReceiptPrinted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [receiptPos, setReceiptPos] = useState({ x: 0, y: 0 });
  const [dispenserState, setDispenserState] = useState('idle'); // idle, scanning, waiting_cup, dispensing, complete
  const [cupPlaced, setCupPlaced] = useState(false);
  const [fillLevel, setFillLevel] = useState(0);
  const [blinkCup, setBlinkCup] = useState(false);
  const [cupFading, setCupFading] = useState(false);

  const drinks = [
    { id: 1, name: 'Kopi Susu', price: 15000, emoji: '☕' },
    { id: 2, name: 'Es Teh', price: 8000, emoji: '🍵' },
    { id: 3, name: 'Jus Jeruk', price: 12000, emoji: '🍊' },
    { id: 4, name: 'Milkshake', price: 18000, emoji: '🥤' }
  ];

  const addToCart = (drink) => {
    setCart([...cart, drink]);
  };

  const getTotalPrice = () => {
    return cart.reduce((sum, item) => sum + item.price, 0);
  };

  const handlePayment = () => {
    setKioskState('payment');
    setTimeout(() => {
      setKioskState('complete');
      setIsPrinting(true);
      
      setTimeout(() => {
        setIsPrinting(false);
        setReceiptPrinted(true);
      }, 2000);
    }, 1500);
  };

  const handleDragStart = (e) => {
    e.preventDefault();
    if (!receiptPrinted) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    setIsDragging(true);
  };

  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    setReceiptPos({
      x: e.clientX - dragOffset.x,
      y: e.clientY - dragOffset.y
    });
  }, [dragOffset, isDragging]);

  const handleMouseUp = useCallback((e) => {
    if (!isDragging) return;
    setIsDragging(false);
    
    const dispenserEl = document.getElementById('dispenser-scanner');
    if (dispenserEl) {
      const rect = dispenserEl.getBoundingClientRect();
      const inDropZone = e.clientX >= rect.left && e.clientX <= rect.right &&
                         e.clientY >= rect.top && e.clientY <= rect.bottom;
      
      if (inDropZone) {
        setReceiptPrinted(false);
        setReceiptPos({ x: 0, y: 0 });
        setDispenserState('scanning');
        setTimeout(() => {
          setDispenserState('waiting_cup');
        }, 1500);
      } else {
        // Reset position if not dropped in zone
        setReceiptPos({ x: 0, y: 0 });
      }
    }
  }, [isDragging]);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [handleMouseMove, handleMouseUp, isDragging]);

  const handleCupPlace = () => {
    if (dispenserState !== 'waiting_cup') return;
    setCupPlaced(true);
    setDispenserState('dispensing');
    
    let level = 0;
    const interval = setInterval(() => {
      level += 5;
      setFillLevel(level);
      if (level >= 100) {
        clearInterval(interval);
        setDispenserState('complete');
        setBlinkCup(true);
      }
    }, 50);
  };

  const handleCupRemove = () => {
    if (dispenserState !== 'complete') return;
    setCupFading(true);
    setTimeout(() => {
      setCupPlaced(false);
      setFillLevel(0);
      setDispenserState('idle');
      setKioskState('home');
      setCart([]);
      setCupFading(false);
      setBlinkCup(false);
    }, 500);
  };

  const hasReachedDispenser = dispenserState !== 'idle';
  const flowSteps = [
    {
      label: 'Order',
      icon: '📱',
      isActive: kioskState === 'menu' || kioskState === 'checkout',
      isDone: kioskState === 'payment' || kioskState === 'complete' || hasReachedDispenser
    },
    {
      label: 'Payment',
      icon: '💳',
      isActive: kioskState === 'payment',
      isDone: kioskState === 'complete' || hasReachedDispenser
    },
    {
      label: 'Print',
      icon: '🖨️',
      isActive: isPrinting,
      isDone: receiptPrinted || hasReachedDispenser
    },
    {
      label: 'Scan',
      icon: '📷',
      isActive: dispenserState === 'scanning',
      isDone: ['waiting_cup', 'dispensing', 'complete'].includes(dispenserState)
    },
    {
      label: 'Dispense',
      icon: '🥤',
      isActive: dispenserState === 'waiting_cup' || dispenserState === 'dispensing',
      isDone: dispenserState === 'complete'
    },
    {
      label: 'Complete',
      icon: '✅',
      isActive: dispenserState === 'complete',
      isDone: false
    }
  ];

  const getFlowStepClass = (step) => {
    if (step.isDone) return 'text-green-400';
    if (step.isActive) return 'text-purple-300';
    return 'text-slate-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1C1C1C] via-[#2A2A2A] to-[#000000] p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-[#FFFFFF] mb-2 text-center">
          IoT POS System Simulation
        </h1>
        <p className="text-purple-300 text-center mb-8">End-to-End Flow: Kiosk → Payment → Print → Scan → Dispense</p>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* KIOSK - Android Emulator */}
          <div className="flex flex-col items-center">
            <div className="bg-slate-800 rounded-3xl p-4 shadow-2xl border-4 border-slate-700">
              <div className="bg-black rounded-2xl overflow-hidden w-80 h-[600px] shadow-inner">
                {/* Status Bar */}
                <div className="bg-slate-900 h-8 flex items-center justify-between px-4 text-white text-xs">
                  <span>9:41</span>
                  <div className="flex gap-1">
                    <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  </div>
                </div>
                
                {/* Kiosk Content */}
                <div className="bg-gradient-to-br from-purple-600 to-pink-600 h-full p-6 overflow-y-auto">
                  {kioskState === 'home' && (
                    <div className="text-center text-white space-y-6">
                      <h2 className="text-3xl font-bold mt-8">Welcome!</h2>
                      <p className="text-lg">Touch to Order</p>
                      <button
                        onClick={() => setKioskState('menu')}
                        className="bg-white text-purple-600 px-8 py-4 rounded-full font-bold text-xl hover:scale-105 transition mt-12"
                      >
                        Start Order
                      </button>
                    </div>
                  )}
                  
                  {kioskState === 'menu' && (
                    <div className="text-white space-y-4">
                      <h2 className="text-2xl font-bold">Menu</h2>
                      <div className="space-y-3">
                        {drinks.map(drink => (
                          <div key={drink.id} className="bg-white/20 backdrop-blur p-4 rounded-lg flex justify-between items-center">
                            <div>
                              <span className="text-2xl mr-2">{drink.emoji}</span>
                              <span className="font-semibold">{drink.name}</span>
                              <p className="text-sm">Rp {drink.price.toLocaleString()}</p>
                            </div>
                            <button
                              onClick={() => addToCart(drink)}
                              className="bg-white text-purple-600 px-4 py-2 rounded-full font-bold hover:scale-105 transition"
                            >
                              +
                            </button>
                          </div>
                        ))}
                      </div>
                      {cart.length > 0 && (
                        <div className="mt-6 bg-white/30 backdrop-blur p-4 rounded-lg">
                          <h3 className="font-bold mb-2">Cart ({cart.length})</h3>
                          <p className="text-2xl font-bold">Rp {getTotalPrice().toLocaleString()}</p>
                          <button
                            onClick={() => setKioskState('checkout')}
                            className="w-full bg-green-500 text-white px-6 py-3 rounded-full font-bold mt-3 hover:bg-green-600 transition"
                          >
                            Checkout
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {kioskState === 'checkout' && (
                    <div className="text-white space-y-4">
                      <h2 className="text-2xl font-bold">Order Summary</h2>
                      <div className="bg-white/20 backdrop-blur p-4 rounded-lg space-y-2">
                        {cart.map((item, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>{item.emoji} {item.name}</span>
                            <span>Rp {item.price.toLocaleString()}</span>
                          </div>
                        ))}
                        <div className="border-t border-white/30 pt-2 mt-2">
                          <div className="flex justify-between font-bold text-xl">
                            <span>Total</span>
                            <span>Rp {getTotalPrice().toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={handlePayment}
                        className="w-full bg-blue-500 text-white px-6 py-4 rounded-full font-bold text-xl hover:bg-blue-600 transition"
                      >
                        Pay Now
                      </button>
                    </div>
                  )}
                  
                  {kioskState === 'payment' && (
                    <div className="text-white text-center space-y-6 mt-20">
                      <div className="animate-spin rounded-full h-20 w-20 border-b-4 border-white mx-auto"></div>
                      <h2 className="text-2xl font-bold">Processing Payment...</h2>
                    </div>
                  )}
                  
                  {kioskState === 'complete' && (
                    <div className="text-white text-center space-y-6 mt-20">
                      <div className="text-6xl">✓</div>
                      <h2 className="text-2xl font-bold">Payment Success!</h2>
                      <p>Printing receipt...</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Home Button */}
              <div className="flex justify-center mt-4">
                <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center">
                  <div className="w-12 h-12 bg-slate-600 rounded-full"></div>
                </div>
              </div>
            </div>
            
            <p className="text-purple-300 mt-4 text-center">📱 Kiosk Touchscreen</p>
          </div>
          
          {/* RECEIPT PRINTER */}
          <div className="flex flex-col items-center justify-center relative">
            <div className="bg-slate-800 rounded-2xl p-6 shadow-2xl w-80 h-64 relative overflow-hidden">
              <Printer className="text-purple-400 w-12 h-12 mx-auto mb-4" />
              <h3 className="text-white text-xl font-bold text-center mb-2">Thermal Printer</h3>
              
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48">
                {isPrinting && (
                  <div className="bg-white rounded-t-lg shadow-lg animate-slide-down">
                    <div className="p-4 text-xs space-y-1 border-2 border-dashed border-slate-300">
                      <p className="font-bold text-center">RECEIPT</p>
                      <p className="text-center text-[10px]">-------------------</p>
                      {cart.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-[10px]">
                          <span>{item.name}</span>
                          <span>{item.price.toLocaleString()}</span>
                        </div>
                      ))}
                      <p className="text-center text-[10px]">-------------------</p>
                      <p className="font-bold text-right">Total: {getTotalPrice().toLocaleString()}</p>
                      <p className="text-center text-[10px] mt-2">QR CODE</p>
                      <div className="bg-black h-16 w-16 mx-auto grid grid-cols-4 gap-[2px] p-1">
                        {[...Array(16)].map((_, i) => (
                          <div key={i} className="bg-white" style={{opacity: Math.random() > 0.5 ? 1 : 0}}></div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                
                {receiptPrinted && (
                  <div
                    onMouseDown={handleDragStart}
                    className={`bg-white rounded-lg shadow-2xl select-none ${
                      isDragging ? 'cursor-grabbing fixed z-50' : 'cursor-grab absolute bottom-0'
                    }`}
                    style={isDragging ? {
                      left: `${receiptPos.x}px`,
                      top: `${receiptPos.y}px`,
                      pointerEvents: 'none'
                    } : {
                      transform: 'translateY(120px)'
                    }}
                  >
                    <div className="p-4 text-xs space-y-1 border-2 border-dashed border-slate-300">
                      <p className="font-bold text-center">RECEIPT</p>
                      <p className="text-center text-[10px]">-------------------</p>
                      {cart.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-[10px]">
                          <span>{item.name}</span>
                          <span>{item.price.toLocaleString()}</span>
                        </div>
                      ))}
                      <p className="text-center text-[10px]">-------------------</p>
                      <p className="font-bold text-right">Total: {getTotalPrice().toLocaleString()}</p>
                      <p className="text-center text-[10px] mt-2">QR CODE</p>
                      <div className="bg-black h-16 w-16 mx-auto grid grid-cols-4 gap-[2px] p-1">
                        {[...Array(16)].map((_, i) => (
                          <div key={i} className="bg-white" style={{opacity: Math.random() > 0.5 ? 1 : 0}}></div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <p className="text-purple-300 mt-4 text-center">🖨️ Thermal Printer</p>
            {receiptPrinted && (
              <p className="text-yellow-400 mt-2 text-sm animate-pulse">👆 Drag receipt to dispenser scanner</p>
            )}
          </div>
          
          {/* SMART DISPENSER */}
          <div className="flex flex-col items-center">
            <div className="bg-slate-800 rounded-3xl p-6 shadow-2xl w-80">
              {/* QR Scanner Area */}
              <div
                id="dispenser-scanner"
                className={`border-4 border-dashed rounded-xl p-4 mb-6 transition ${
                  dispenserState === 'waiting_cup' ? 'border-purple-500' : 'border-slate-600'
                }`}
              >
                <Scan className={`w-12 h-12 mx-auto mb-2 ${
                  dispenserState === 'scanning' ? 'text-green-500 animate-pulse' : 'text-slate-500'
                }`} />
                <p className="text-center text-sm text-slate-400">QR Scanner</p>
                {dispenserState === 'scanning' && (
                  <p className="text-center text-green-400 text-xs mt-2 animate-pulse">Scanning...</p>
                )}
              </div>
              
              {/* LED Display */}
              <div className="bg-black rounded-lg p-4 mb-6">
                <MonitorDot className="w-6 h-6 text-green-500 inline mr-2" />
                <span className="text-green-400 font-mono text-sm">
                  {dispenserState === 'idle' && 'READY'}
                  {dispenserState === 'scanning' && 'SCANNING QR...'}
                  {dispenserState === 'waiting_cup' && 'PLACE CUP'}
                  {dispenserState === 'dispensing' && 'DISPENSING...'}
                  {dispenserState === 'complete' && 'ENJOY!'}
                </span>
              </div>
              
              {/* Ultrasonic Sensor & Cup Tray */}
              <div className="relative">
                <div className="bg-slate-700 rounded-t-xl p-4 text-center">
                  <div className="flex justify-center gap-4 mb-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  </div>
                  <p className="text-xs text-slate-400">Ultrasonic Sensor</p>
                </div>
                
                {/* Dispense Nozzle */}
                <div className="flex justify-center">
                  <div className="w-16 h-8 bg-slate-600 rounded-b-full relative">
                    {dispenserState === 'dispensing' && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 w-1 bg-gradient-to-b from-amber-600 to-amber-400 animate-pulse"
                           style={{ height: '60px' }}></div>
                    )}
                  </div>
                </div>
                
                {/* Cup Tray */}
                <div
                  onClick={handleCupPlace}
                  className={`bg-slate-600 rounded-lg h-32 mt-4 flex items-end justify-center pb-4 cursor-pointer transition ${
                    dispenserState === 'waiting_cup' ? 'ring-4 ring-purple-500 animate-pulse' : ''
                  }`}
                >
                  {!cupPlaced && dispenserState === 'waiting_cup' && (
                    <p className="text-white text-sm animate-bounce">👆 Click to place cup</p>
                  )}
                  
                  {cupPlaced && (
                    <div
                      onClick={handleCupRemove}
                      className={`relative transition-all duration-500 ${
                        cupFading ? 'opacity-0 -translate-y-20' : 'opacity-100'
                      } ${blinkCup ? 'animate-pulse cursor-pointer hover:scale-110' : ''}`}
                    >
                      <div className="w-16 h-20 bg-gradient-to-b from-transparent to-white/30 rounded-b-xl border-2 border-white/50 relative overflow-hidden">
                        {fillLevel > 0 && (
                          <div
                            className="absolute bottom-0 w-full bg-gradient-to-t from-amber-600 to-amber-400 transition-all duration-100"
                            style={{ height: `${fillLevel}%` }}
                          ></div>
                        )}
                      </div>
                      {blinkCup && (
                        <p className="text-white text-xs text-center mt-2 animate-pulse">Click to take!</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <p className="text-purple-300 mt-4 text-center">🥤 Smart Dispenser</p>
          </div>
        </div>
        
        {/* Flow Indicator */}
        <div className="mt-8 bg-slate-800/50 backdrop-blur rounded-2xl p-6 max-w-4xl mx-auto">
          <h3 className="text-white text-xl font-bold mb-4 text-center">Order Flow Status</h3>
          <div className="flex items-center overflow-x-auto pb-2">
            {flowSteps.map((step, index) => (
              <React.Fragment key={step.label}>
                <div className={`min-w-20 text-center transition-colors ${getFlowStepClass(step)}`}>
                  <div className={`text-3xl mb-2 ${step.isActive ? 'animate-pulse' : ''}`}>{step.icon}</div>
                  <p className="text-sm whitespace-nowrap">{step.label}</p>
                </div>

                {index < flowSteps.length - 1 && (
                  <div className="h-1 min-w-10 flex-1 bg-slate-700 mx-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        flowSteps[index + 1].isActive || flowSteps[index + 1].isDone
                          ? 'w-full bg-purple-500'
                          : 'w-0 bg-purple-500'
                      }`}
                    ></div>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes slide-down {
          from {
            transform: translateY(-100%);
          }
          to {
            transform: translateY(120px);
          }
        }
        .animate-slide-down {
          animation: slide-down 2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Showcase
