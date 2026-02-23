import { useState, useEffect } from "react";

const WHATSAPP_NUMBER = "19454440431"; // mom's number with country code

const SERVICES = [
  { id: 1, name: "Limpieza Express", duration: 45, price: 50, category: "Tratamientos", description: "Vapor, extracción, alta frecuencia y mascarilla" },
  { id: 2, name: "Limpieza Profunda", duration: 75, price: 100, category: "Tratamientos", description: "Vapor, extracción, mascarilla y aparatología" },
  { id: 3, name: "Hidrafacial", duration: 60, price: 120, category: "Tratamientos", description: "Aparatología, masaje facial y mascarilla LED" },
  { id: 4, name: "Microneedling", duration: 60, price: 140, category: "Tratamientos", description: "Inducción de colágeno · Cicatrices, manchas y líneas de expresión" },
];

const COMBOS = [
  { id: 10, name: "Glow Básico", price: 145, savings: 25, category: "Combos", description: "Limpieza Express + Hidrafacial", duration: 90 },
  { id: 11, name: "Renovación Completa", price: 200, savings: 40, category: "Combos", description: "Limpieza Profunda + Microneedling", duration: 120 },
  { id: 12, name: "Experiencia Premium", price: 250, savings: 110, category: "Combos", description: "Limpieza Profunda + Hidrafacial + Microneedling", duration: 150 },
];

const PACKAGES = [
  { sessions: 2, discount: 10, tagline: "Ideal para empezar", popular: false },
  { sessions: 4, discount: 15, tagline: "Resultados visibles", popular: true },
  { sessions: 6, discount: 20, tagline: "Transformación completa", popular: false },
];

const TIME_SLOTS = [
  "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM",
  "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM"
];

const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DAYS_SHORT = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
const DAYS_LONG = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];

function getDaysInMonth(year, month) { return new Date(year, month + 1, 0).getDate(); }
function getFirstDayOfMonth(year, month) { return new Date(year, month, 1).getDay(); }

export default function BookingApp() {
  const [step, setStep] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [clientInfo, setClientInfo] = useState({ name: "", phone: "", email: "", notes: "" });
  const [confirmed, setConfirmed] = useState(false);
  const [activeTab, setActiveTab] = useState("Tratamientos");
  const [mounted, setMounted] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState("");

  useEffect(() => { setMounted(true); }, []);

  const today = new Date();
  today.setHours(0,0,0,0);

  const getTotal = () => {
    if (!selectedItem) return 0;
    let base = selectedItem.price;
    if (selectedPackage) {
      base = base * selectedPackage.sessions * (1 - selectedPackage.discount / 100);
    }
    return Math.round(base);
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const isDateDisabled = (day) => {
    const date = new Date(currentYear, currentMonth, day);
    return date < today || date.getDay() === 0;
  };

  const isDateSelected = (day) => {
    if (!selectedDate) return false;
    return selectedDate.getDate() === day && selectedDate.getMonth() === currentMonth && selectedDate.getFullYear() === currentYear;
  };

  const buildWhatsAppMessage = () => {
    const dateStr = selectedDate ? `${DAYS_LONG[selectedDate.getDay()]}, ${selectedDate.getDate()} de ${MONTHS[selectedDate.getMonth()]} ${selectedDate.getFullYear()}` : "";
    const pkgLine = selectedPackage ? `\n📦 Paquete: ${selectedPackage.sessions} sesiones (${selectedPackage.discount}% OFF)` : "";
    const notesLine = clientInfo.notes ? `\n📝 Notas: ${clientInfo.notes}` : "";

    const message = `✨ *Nueva Cita — NPG Esthetics* ✨

👤 *Cliente:* ${clientInfo.name}
📱 *Teléfono:* ${clientInfo.phone}
📧 *Email:* ${clientInfo.email}

💆 *Servicio:* ${selectedItem?.name}${pkgLine}
📅 *Fecha:* ${dateStr}
🕐 *Hora:* ${selectedTime}
⏱ *Duración:* ~${selectedItem?.duration} min

💰 *Total: $${getTotal()}*${notesLine}

¡Gracias por elegir NPG Esthetics! 🤍`;

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  const handleConfirm = () => {
    const url = buildWhatsAppMessage();
    setWhatsappUrl(url);
    setConfirmed(true);
    setStep(4);
  };

  const reset = () => {
    setStep(0); setSelectedItem(null); setSelectedPackage(null);
    setSelectedDate(null); setSelectedTime(null);
    setClientInfo({ name: "", phone: "", email: "", notes: "" });
    setConfirmed(false); setActiveTab("Tratamientos"); setWhatsappUrl("");
  };

  const canProceed = () => {
    if (step === 0) return selectedItem !== null;
    if (step === 1) return selectedDate !== null;
    if (step === 2) return selectedTime !== null;
    if (step === 3) return clientInfo.name && clientInfo.phone;
    return false;
  };

  const bookedSlots = selectedDate ? TIME_SLOTS.filter((_, i) => {
    const seed = (selectedDate.getDate() * 7 + i * 13) % 5;
    return seed === 0 || seed === 3;
  }) : [];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(165deg, #faf7f3 0%, #f5ede4 35%, #f0e6da 70%, #ece0d3 100%)",
      fontFamily: "'Cormorant Garamond', Georgia, serif",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{ position:"fixed",top:-150,right:-150,width:450,height:450,borderRadius:"50%",background:"radial-gradient(circle,rgba(193,164,137,0.12) 0%,transparent 70%)",pointerEvents:"none" }}/>
      <div style={{ position:"fixed",bottom:-100,left:-100,width:350,height:350,borderRadius:"50%",background:"radial-gradient(circle,rgba(168,139,116,0.08) 0%,transparent 70%)",pointerEvents:"none" }}/>

      <header style={{
        textAlign:"center", padding:"36px 20px 12px",
        opacity: mounted?1:0, transform: mounted?"translateY(0)":"translateY(-20px)",
        transition:"all 0.8s cubic-bezier(0.22,1,0.36,1)",
      }}>
        <div style={{
          display:"inline-flex",alignItems:"center",gap:12,marginBottom:6,
          letterSpacing:5,fontSize:10,textTransform:"uppercase",
          color:"#a08b74",fontFamily:"'Nunito Sans','Helvetica Neue',sans-serif",fontWeight:300,
        }}>
          <span style={{width:28,height:1,background:"#c1a489"}}/>
          Studio & Cuidado Personal
          <span style={{width:28,height:1,background:"#c1a489"}}/>
        </div>
        <h1 style={{
          fontSize:"clamp(34px,7vw,56px)",fontWeight:400,color:"#3d3028",
          margin:"2px 0",letterSpacing:2,lineHeight:1.05,
        }}>
          NPG Esthetics
        </h1>
        <p style={{
          fontFamily:"'Nunito Sans',sans-serif",fontSize:11.5,color:"#9a8575",
          letterSpacing:3,textTransform:"uppercase",fontWeight:300,margin:"4px 0 0"
        }}>
          Tu piel merece lo mejor
        </p>
        <div style={{
          fontFamily:"'Nunito Sans',sans-serif",fontSize:12,color:"#a08b74",
          marginTop:10,display:"flex",justifyContent:"center",gap:20,flexWrap:"wrap"
        }}>
          <span>✆ (945) 444-0431</span>
          <span>✦ @NPGEsthetics</span>
        </div>
      </header>

      {!confirmed && (
        <div style={{
          display:"flex",justifyContent:"center",gap:6,padding:"14px 20px 20px",
          opacity: mounted?1:0, transition:"opacity 0.6s ease 0.2s"
        }}>
          {["Servicios","Fecha","Hora","Datos"].map((label,i) => (
            <button key={label} onClick={() => { if(i<step) setStep(i); }} style={{
              display:"flex",alignItems:"center",gap:5,background:"none",border:"none",
              cursor:i<step?"pointer":"default",padding:"4px 0",fontFamily:"'Nunito Sans',sans-serif",
            }}>
              <div style={{
                width:26,height:26,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:11,fontWeight:600,
                background:i<=step?"#3d3028":"transparent",
                color:i<=step?"#faf6f1":"#b8a494",
                border:i<=step?"none":"1.5px solid #cbbdaf",transition:"all 0.4s ease",
              }}>{i<step?"✓":i+1}</div>
              <span style={{
                fontSize:11.5,color:i<=step?"#3d3028":"#b8a494",fontWeight:i===step?600:400,
                letterSpacing:0.5,transition:"color 0.3s ease",
              }}>{label}</span>
              {i<3&&<span style={{color:"#d4c5b5",margin:"0 3px",fontSize:9}}>—</span>}
            </button>
          ))}
        </div>
      )}

      <main style={{ maxWidth:580,margin:"0 auto",padding:"0 20px 130px" }}>

        {step===0 && (
          <div style={{ opacity:mounted?1:0,transform:mounted?"translateY(0)":"translateY(16px)",transition:"all 0.5s ease 0.3s" }}>
            <h2 style={{fontSize:26,fontWeight:400,color:"#3d3028",marginBottom:4,textAlign:"center"}}>
              Elige Tu Servicio
            </h2>
            <p style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:13,color:"#9a8575",textAlign:"center",marginBottom:20}}>
              Selecciona un tratamiento o combo
            </p>

            <div style={{ display:"flex",gap:6,justifyContent:"center",marginBottom:20 }}>
              {["Tratamientos","Combos Especiales"].map(tab => {
                const isActive = (tab === "Tratamientos" && activeTab === "Tratamientos") || (tab === "Combos Especiales" && activeTab === "Combos");
                return (
                  <button key={tab} onClick={() => { setActiveTab(tab === "Combos Especiales" ? "Combos" : "Tratamientos"); setSelectedItem(null); setSelectedPackage(null); }} style={{
                    padding:"8px 22px",borderRadius:20,
                    border:isActive?"none":"1px solid #d4c5b5",
                    background:isActive?"#3d3028":"transparent",
                    color:isActive?"#faf6f1":"#7a6b5d",
                    fontFamily:"'Nunito Sans',sans-serif",fontSize:12.5,fontWeight:500,
                    cursor:"pointer",letterSpacing:0.5,transition:"all 0.3s ease",
                  }}>{tab}</button>
                );
              })}
            </div>

            {activeTab === "Combos" && (
              <div style={{
                textAlign:"center",marginBottom:16,fontFamily:"'Nunito Sans',sans-serif",
                fontSize:12,color:"#a08b74",letterSpacing:1.5,textTransform:"uppercase",fontWeight:400
              }}>
                Más valor en cada visita
              </div>
            )}

            <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
              {(activeTab==="Tratamientos" ? SERVICES : COMBOS).map((item,i) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <button key={item.id} onClick={() => { setSelectedItem(item); setSelectedPackage(null); }} style={{
                    background: isSelected?"rgba(61,48,40,0.05)":"rgba(255,255,255,0.6)",
                    border: isSelected?"1.5px solid #3d3028":"1px solid rgba(193,164,137,0.3)",
                    borderRadius:14,padding:"18px 20px",cursor:"pointer",textAlign:"left",
                    transition:"all 0.3s ease",backdropFilter:"blur(10px)",
                    animation:`fadeSlideUp 0.4s ease ${i*0.06}s both`,
                    position:"relative",overflow:"hidden",
                  }}>
                    {item.savings && (
                      <div style={{
                        position:"absolute",top:12,right:12,
                        background:"linear-gradient(135deg,#c1a489,#a08b74)",
                        color:"#fff",fontFamily:"'Nunito Sans',sans-serif",
                        fontSize:10,fontWeight:700,letterSpacing:0.8,
                        padding:"4px 10px",borderRadius:10,textTransform:"uppercase",
                      }}>Ahorras ${item.savings}</div>
                    )}
                    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
                      <div style={{ flex:1 }}>
                        <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:4 }}>
                          <span style={{
                            width:20,height:20,borderRadius:"50%",
                            border:isSelected?"none":"1.5px solid #c1a489",
                            background:isSelected?"#3d3028":"transparent",
                            display:"flex",alignItems:"center",justifyContent:"center",
                            fontSize:11,color:"#faf6f1",flexShrink:0,transition:"all 0.3s ease",
                          }}>{isSelected&&"✓"}</span>
                          <span style={{fontSize:18,fontWeight:500,color:"#3d3028"}}>{item.name}</span>
                        </div>
                        <p style={{
                          fontFamily:"'Nunito Sans',sans-serif",fontSize:12.5,color:"#9a8575",
                          margin:"4px 0 0 30px",lineHeight:1.4,
                        }}>{item.description}</p>
                      </div>
                      <div style={{ textAlign:"right",flexShrink:0,marginLeft:16 }}>
                        <div style={{fontSize:22,fontWeight:400,color:"#3d3028"}}>${item.price}</div>
                        <div style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:11,color:"#b8a494"}}>
                          ~{item.duration} min
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedItem && (
              <div style={{ marginTop:28,animation:"fadeSlideUp 0.4s ease both" }}>
                <h3 style={{fontSize:18,fontWeight:500,color:"#3d3028",textAlign:"center",marginBottom:4}}>
                  Paquetes por Sesiones
                </h3>
                <p style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:12,color:"#9a8575",textAlign:"center",marginBottom:16}}>
                  Aplica a cualquier tratamiento individual o combo
                </p>
                <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10 }}>
                  {PACKAGES.map(pkg => {
                    const isSelected = selectedPackage?.sessions === pkg.sessions;
                    const pkgTotal = Math.round(selectedItem.price * pkg.sessions * (1 - pkg.discount/100));
                    return (
                      <button key={pkg.sessions} onClick={() => setSelectedPackage(isSelected?null:pkg)} style={{
                        padding:"20px 10px 16px",borderRadius:14,cursor:"pointer",textAlign:"center",
                        border:isSelected?"1.5px solid #3d3028":"1px solid rgba(193,164,137,0.3)",
                        background:isSelected?"rgba(61,48,40,0.05)":"rgba(255,255,255,0.55)",
                        backdropFilter:"blur(8px)",transition:"all 0.3s ease",position:"relative",overflow:"hidden",
                      }}>
                        {pkg.popular && (
                          <div style={{
                            position:"absolute",top:0,left:0,right:0,
                            background:"linear-gradient(135deg,#c1a489,#a08b74)",
                            color:"#fff",fontFamily:"'Nunito Sans',sans-serif",
                            fontSize:8.5,fontWeight:700,letterSpacing:1.2,padding:"3px 0",textTransform:"uppercase",
                          }}>Más Popular</div>
                        )}
                        <div style={{fontSize:32,fontWeight:300,color:"#3d3028",lineHeight:1,marginTop:pkg.popular?6:0}}>{pkg.sessions}</div>
                        <div style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:9.5,color:"#a08b74",letterSpacing:1.5,textTransform:"uppercase",fontWeight:600,marginBottom:8}}>Sesiones</div>
                        <div style={{fontSize:16,fontWeight:700,color:"#3d3028",fontFamily:"'Nunito Sans',sans-serif",marginBottom:4}}>{pkg.discount}% OFF</div>
                        <div style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:11,color:"#9a8575",fontStyle:"italic",marginBottom:6}}>{pkg.tagline}</div>
                        <div style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:13,color:"#5a4d42",fontWeight:600}}>${pkgTotal}</div>
                      </button>
                    );
                  })}
                </div>
                <p style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:10.5,color:"#b8a494",textAlign:"center",marginTop:10,fontStyle:"italic"}}>
                  * Los paquetes se pagan por adelantado y tienen validez de 6 meses. No aplican reembolsos.
                </p>
              </div>
            )}
          </div>
        )}

        {step===1 && (
          <div style={{animation:"fadeSlideUp 0.4s ease both"}}>
            <h2 style={{fontSize:26,fontWeight:400,color:"#3d3028",marginBottom:4,textAlign:"center"}}>Elige una Fecha</h2>
            <p style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:13,color:"#9a8575",textAlign:"center",marginBottom:24}}>Cerrado los domingos</p>
            <div style={{
              background:"rgba(255,255,255,0.65)",borderRadius:18,padding:24,
              border:"1px solid rgba(193,164,137,0.25)",backdropFilter:"blur(10px)",
            }}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
                <button onClick={() => {
                  if(currentMonth===0){setCurrentMonth(11);setCurrentYear(y=>y-1);}else setCurrentMonth(m=>m-1);
                }} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:"#7a6b5d",padding:"4px 12px"}}>‹</button>
                <span style={{fontSize:18,fontWeight:500,color:"#3d3028",letterSpacing:1}}>
                  {MONTHS[currentMonth]} {currentYear}
                </span>
                <button onClick={() => {
                  if(currentMonth===11){setCurrentMonth(0);setCurrentYear(y=>y+1);}else setCurrentMonth(m=>m+1);
                }} style={{background:"none",border:"none",fontSize:20,cursor:"pointer",color:"#7a6b5d",padding:"4px 12px"}}>›</button>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,marginBottom:8}}>
                {DAYS_SHORT.map(d=>(
                  <div key={d} style={{textAlign:"center",fontFamily:"'Nunito Sans',sans-serif",fontSize:11,color:"#b8a494",fontWeight:600,letterSpacing:0.8,textTransform:"uppercase",padding:"4px 0"}}>{d}</div>
                ))}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4}}>
                {Array.from({length:firstDay}).map((_,i)=><div key={`e-${i}`}/>)}
                {Array.from({length:daysInMonth}).map((_,i)=>{
                  const day=i+1;const disabled=isDateDisabled(day);const selected=isDateSelected(day);
                  const isToday=day===today.getDate()&&currentMonth===today.getMonth()&&currentYear===today.getFullYear();
                  return (
                    <button key={day} disabled={disabled} onClick={()=>{setSelectedDate(new Date(currentYear,currentMonth,day));setSelectedTime(null);}} style={{
                      aspectRatio:"1",borderRadius:"50%",
                      border:isToday&&!selected?"1.5px solid #c1a489":"none",
                      background:selected?"#3d3028":"transparent",
                      color:selected?"#faf6f1":disabled?"#d4c5b5":"#3d3028",
                      fontSize:15,fontWeight:selected?600:400,
                      cursor:disabled?"default":"pointer",
                      fontFamily:"'Cormorant Garamond',serif",transition:"all 0.2s ease",opacity:disabled?0.4:1,
                    }}>{day}</button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step===2 && (
          <div style={{animation:"fadeSlideUp 0.4s ease both"}}>
            <h2 style={{fontSize:26,fontWeight:400,color:"#3d3028",marginBottom:4,textAlign:"center"}}>Selecciona la Hora</h2>
            <p style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:13,color:"#9a8575",textAlign:"center",marginBottom:8}}>
              {selectedDate && `${DAYS_LONG[selectedDate.getDay()]}, ${selectedDate.getDate()} de ${MONTHS[selectedDate.getMonth()]}`}
            </p>
            <p style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:12,color:"#b8a494",textAlign:"center",marginBottom:24}}>
              Duración estimada: ~{selectedItem?.duration} min
            </p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
              {TIME_SLOTS.map((slot,i)=>{
                const booked=bookedSlots.includes(slot);const selected=selectedTime===slot;
                return (
                  <button key={slot} disabled={booked} onClick={()=>setSelectedTime(slot)} style={{
                    padding:"14px 8px",borderRadius:12,
                    border:selected?"1.5px solid #3d3028":"1px solid rgba(193,164,137,0.3)",
                    background:selected?"rgba(61,48,40,0.06)":booked?"rgba(212,197,181,0.15)":"rgba(255,255,255,0.55)",
                    color:booked?"#cbbdaf":selected?"#3d3028":"#5a4d42",
                    fontFamily:"'Nunito Sans',sans-serif",fontSize:13.5,fontWeight:selected?600:400,
                    cursor:booked?"default":"pointer",transition:"all 0.25s ease",
                    textDecoration:booked?"line-through":"none",backdropFilter:"blur(8px)",
                    animation:`fadeSlideUp 0.3s ease ${i*0.03}s both`,
                  }}>{slot}</button>
                );
              })}
            </div>
          </div>
        )}

        {step===3 && (
          <div style={{animation:"fadeSlideUp 0.4s ease both"}}>
            <h2 style={{fontSize:26,fontWeight:400,color:"#3d3028",marginBottom:4,textAlign:"center"}}>Tus Datos</h2>
            <p style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:13,color:"#9a8575",textAlign:"center",marginBottom:28}}>
              Ya casi — solo unos detalles
            </p>
            <div style={{display:"flex",flexDirection:"column",gap:16}}>
              {[
                {key:"name",label:"Nombre Completo",type:"text",placeholder:"María García",required:true},
                {key:"phone",label:"Teléfono",type:"tel",placeholder:"(945) 000-0000",required:true},
                {key:"email",label:"Correo Electrónico (opcional)",type:"email",placeholder:"maria@ejemplo.com",required:false},
              ].map(field=>(
                <div key={field.key}>
                  <label style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:11,fontWeight:600,color:"#7a6b5d",letterSpacing:1.5,textTransform:"uppercase",display:"block",marginBottom:6}}>{field.label}</label>
                  <input type={field.type} placeholder={field.placeholder} value={clientInfo[field.key]}
                    onChange={e=>setClientInfo(prev=>({...prev,[field.key]:e.target.value}))}
                    style={{
                      width:"100%",padding:"14px 16px",borderRadius:12,
                      border:"1px solid rgba(193,164,137,0.35)",background:"rgba(255,255,255,0.6)",
                      backdropFilter:"blur(10px)",fontFamily:"'Nunito Sans',sans-serif",fontSize:14,color:"#3d3028",
                      outline:"none",boxSizing:"border-box",transition:"border-color 0.3s ease",
                    }}
                    onFocus={e=>e.target.style.borderColor="#a08b74"}
                    onBlur={e=>e.target.style.borderColor="rgba(193,164,137,0.35)"}
                  />
                </div>
              ))}
              <div>
                <label style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:11,fontWeight:600,color:"#7a6b5d",letterSpacing:1.5,textTransform:"uppercase",display:"block",marginBottom:6}}>Notas (opcional)</label>
                <textarea placeholder="Alergias, preocupaciones de la piel, solicitudes especiales..."
                  value={clientInfo.notes} onChange={e=>setClientInfo(prev=>({...prev,notes:e.target.value}))}
                  rows={3} style={{
                    width:"100%",padding:"14px 16px",borderRadius:12,
                    border:"1px solid rgba(193,164,137,0.35)",background:"rgba(255,255,255,0.6)",
                    backdropFilter:"blur(10px)",fontFamily:"'Nunito Sans',sans-serif",fontSize:14,color:"#3d3028",
                    outline:"none",resize:"vertical",boxSizing:"border-box",
                  }}
                  onFocus={e=>e.target.style.borderColor="#a08b74"}
                  onBlur={e=>e.target.style.borderColor="rgba(193,164,137,0.35)"}
                />
              </div>
            </div>

            <div style={{
              marginTop:28,padding:22,borderRadius:16,
              background:"rgba(255,255,255,0.5)",border:"1px solid rgba(193,164,137,0.2)",backdropFilter:"blur(12px)",
            }}>
              <h3 style={{fontSize:13,fontFamily:"'Nunito Sans',sans-serif",fontWeight:600,color:"#7a6b5d",letterSpacing:1.5,textTransform:"uppercase",marginTop:0,marginBottom:14}}>
                Resumen de Cita
              </h3>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:6,fontFamily:"'Nunito Sans',sans-serif",fontSize:14,color:"#3d3028",fontWeight:500}}>
                <span>{selectedItem?.name}</span>
                <span>${selectedItem?.price}{selectedPackage ? " c/u" : ""}</span>
              </div>
              {selectedPackage && (
                <div style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:12.5,color:"#a08b74",marginBottom:6}}>
                  Paquete de {selectedPackage.sessions} sesiones · {selectedPackage.discount}% descuento
                </div>
              )}
              <div style={{height:1,background:"rgba(193,164,137,0.25)",margin:"12px 0"}}/>
              <div style={{display:"flex",justifyContent:"space-between",fontFamily:"'Nunito Sans',sans-serif",fontSize:13,color:"#5a4d42",marginBottom:4}}>
                <span>📅 {selectedDate&&`${selectedDate.getDate()} de ${MONTHS[selectedDate.getMonth()]}, ${selectedDate.getFullYear()}`}</span>
                <span>🕐 {selectedTime}</span>
              </div>
              <div style={{height:1,background:"rgba(193,164,137,0.25)",margin:"12px 0"}}/>
              <div style={{display:"flex",justifyContent:"space-between",fontSize:22,fontWeight:500,color:"#3d3028"}}>
                <span>Total</span>
                <span>${getTotal()}</span>
              </div>
            </div>

            {/* WhatsApp info banner */}
            <div style={{
              marginTop:16,padding:"14px 18px",borderRadius:12,
              background:"rgba(37,211,102,0.08)",border:"1px solid rgba(37,211,102,0.2)",
              display:"flex",alignItems:"center",gap:12,
            }}>
              <span style={{fontSize:24}}>💬</span>
              <p style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:12.5,color:"#3d3028",margin:0,lineHeight:1.5}}>
                Al confirmar, se abrirá <strong>WhatsApp</strong> con los detalles de tu cita para enviarlos directamente al studio.
              </p>
            </div>
          </div>
        )}

        {step===4&&confirmed&&(
          <div style={{textAlign:"center",padding:"36px 0",animation:"fadeSlideUp 0.5s ease both"}}>
            <div style={{
              width:72,height:72,borderRadius:"50%",background:"#25D366",
              display:"flex",alignItems:"center",justifyContent:"center",
              margin:"0 auto 20px",fontSize:32,color:"#fff",
              animation:"scaleIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both",
            }}>✓</div>
            <h2 style={{fontSize:30,fontWeight:400,color:"#3d3028",marginBottom:8}}>¡Casi Listo!</h2>
            <p style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:14,color:"#9a8575",maxWidth:340,margin:"0 auto 28px",lineHeight:1.6}}>
              Envía el mensaje por WhatsApp para confirmar tu cita. Tu esteticista te responderá para confirmar la disponibilidad.
            </p>

            <div style={{
              background:"rgba(255,255,255,0.55)",borderRadius:16,padding:24,
              border:"1px solid rgba(193,164,137,0.2)",textAlign:"left",backdropFilter:"blur(12px)",marginBottom:28,
            }}>
              <div style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:12,color:"#b8a494",letterSpacing:1,textTransform:"uppercase",marginBottom:12}}>
                Detalles de la Cita
              </div>
              <div style={{fontSize:20,color:"#3d3028",marginBottom:2}}>
                {selectedDate&&`${DAYS_LONG[selectedDate.getDay()]}, ${selectedDate.getDate()} de ${MONTHS[selectedDate.getMonth()]}`}
              </div>
              <div style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:14,color:"#7a6b5d",marginBottom:4}}>
                {selectedTime} · ~{selectedItem?.duration} min
              </div>
              <div style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:13,color:"#5a4d42",marginBottom:14}}>
                Cliente: {clientInfo.name}
              </div>
              <div style={{
                padding:"12px 0",borderTop:"1px solid rgba(193,164,137,0.15)",
                fontFamily:"'Nunito Sans',sans-serif",fontSize:14,color:"#3d3028",fontWeight:500,
                display:"flex",justifyContent:"space-between",
              }}>
                <span>{selectedItem?.name}{selectedPackage?` × ${selectedPackage.sessions} sesiones`:""}</span>
              </div>
              {selectedPackage && (
                <div style={{fontFamily:"'Nunito Sans',sans-serif",fontSize:12,color:"#a08b74",marginBottom:4}}>
                  Paquete {selectedPackage.sessions} sesiones · {selectedPackage.discount}% descuento
                </div>
              )}
              <div style={{borderTop:"1px solid rgba(193,164,137,0.25)",marginTop:10,paddingTop:10,display:"flex",justifyContent:"space-between",fontSize:20,color:"#3d3028",fontWeight:500}}>
                <span>Total</span><span>${getTotal()}</span>
              </div>
            </div>

            <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" style={{
                padding:"16px 36px",borderRadius:28,
                background:"#25D366",color:"#fff",
                fontFamily:"'Nunito Sans',sans-serif",fontSize:14,fontWeight:700,
                letterSpacing:0.5,textDecoration:"none",display:"inline-flex",alignItems:"center",gap:10,
                boxShadow:"0 4px 20px rgba(37,211,102,0.35)",
                transition:"all 0.3s ease",
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                Enviar por WhatsApp
              </a>
              <button onClick={reset} style={{
                padding:"14px 30px",borderRadius:28,background:"none",
                border:"1.5px solid #3d3028",color:"#3d3028",
                fontFamily:"'Nunito Sans',sans-serif",fontSize:13,fontWeight:600,
                letterSpacing:0.5,cursor:"pointer",transition:"all 0.3s ease",
              }}
                onMouseEnter={e=>{e.target.style.background="#3d3028";e.target.style.color="#faf6f1";}}
                onMouseLeave={e=>{e.target.style.background="none";e.target.style.color="#3d3028";}}
              >Agendar Otra Cita</button>
            </div>
          </div>
        )}
      </main>

      {!confirmed && (
        <div style={{
          position:"fixed",bottom:0,left:0,right:0,
          background:"linear-gradient(to top,rgba(250,246,241,0.98) 60%,rgba(250,246,241,0))",
          padding:"40px 20px 24px",display:"flex",justifyContent:"center",gap:12,
        }}>
          {step>0&&(
            <button onClick={()=>setStep(s=>s-1)} style={{
              padding:"14px 28px",borderRadius:28,background:"none",border:"1.5px solid #c1a489",
              color:"#7a6b5d",fontFamily:"'Nunito Sans',sans-serif",fontSize:13,fontWeight:600,
              letterSpacing:0.5,cursor:"pointer",transition:"all 0.3s ease",
            }}>Atrás</button>
          )}
          <button disabled={!canProceed()} onClick={()=>step===3?handleConfirm():setStep(s=>s+1)} style={{
            padding:"14px 44px",borderRadius:28,
            background:canProceed()?"#3d3028":"#d4c5b5",border:"none",color:"#faf6f1",
            fontFamily:"'Nunito Sans',sans-serif",fontSize:13,fontWeight:600,
            letterSpacing:1,textTransform:"uppercase",
            cursor:canProceed()?"pointer":"default",transition:"all 0.3s ease",
            boxShadow:canProceed()?"0 4px 20px rgba(61,48,40,0.25)":"none",
          }}>
            {step===3?"Confirmar Cita":"Continuar"}
            {selectedItem&&step===0&&(<span style={{marginLeft:8,opacity:0.7}}>· ${getTotal()}</span>)}
          </button>
        </div>
      )}

      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600&family=Nunito+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
      <style>{`
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scaleIn { from{transform:scale(0)} to{transform:scale(1)} }
        input::placeholder,textarea::placeholder{color:#c1a489}
        *{-webkit-tap-highlight-color:transparent}
        ::-webkit-scrollbar{display:none}
      `}</style>
    </div>
  );
}
