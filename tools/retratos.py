# Genera los retratos por defecto (icons/retrato-investigador.svg y icons/retrato-pnj.svg). Ejecutar desde icons/.
# Proporciones de busto: cabeza 160×224 (1:1,4), orejas entre cejas y nariz,
# cuello ≈ 0,75 de la mandíbula, hombros ≈ 2,6 cabezas, ala del sombrero ≈ 1,7 cabezas.
CABEZA = ("M256 104 C300 104 334 134 336 184 C338 206 336 222 334 234 "
          "L341 232 C351 236 351 268 341 279 L332 281 "
          "C328 297 312 312 290 320 C276 326 264 329 256 329 C248 329 236 326 222 320 "
          "C200 312 184 297 180 281 L171 279 C161 268 161 236 171 232 L178 234 "
          "C176 222 174 206 176 184 C178 134 212 104 256 104 Z")
CUELLO = "M212 296 L212 352 L300 352 L300 296 Z"
TORSO = ("M212 330 C192 350 156 366 116 378 C74 392 50 428 40 512 L472 512 "
         "C462 428 438 392 396 378 C356 366 320 350 300 330 Z")
VINETA = '<radialGradient id="vineta" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.75"/></radialGradient>'

investigador = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    {VINETA}
    <radialGradient id="pared" cx="0.7" cy="0.3" r="0.85"><stop offset="0" stop-color="#4d514b"/><stop offset="0.55" stop-color="#262927"/><stop offset="1" stop-color="#0d0f0f"/></radialGradient>
    <pattern id="persiana" width="512" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)"><rect width="512" height="16" fill="#e8d7a2" fill-opacity="0.15"/></pattern>
    <linearGradient id="contraluz" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#d9c48a" stop-opacity="0.55"/><stop offset="0.3" stop-color="#d9c48a" stop-opacity="0"/></linearGradient>
    <clipPath id="figura"><path d="{CABEZA}"/><path d="{CUELLO}"/><path d="{TORSO}"/></clipPath>
  </defs>
  <rect width="512" height="512" fill="url(#pared)"/>
  <rect width="512" height="512" fill="url(#persiana)"/>
  <clipPath id="bajoSombrero"><rect y="196" width="512" height="316"/></clipPath>
  <g fill="#09090a"><path d="{TORSO}"/><path d="{CUELLO}"/><path d="{CABEZA}" clip-path="url(#bajoSombrero)"/></g>
  <g clip-path="url(#bajoSombrero)"><g clip-path="url(#figura)"><rect width="512" height="512" fill="url(#persiana)" opacity="0.7"/><rect x="250" width="262" height="512" fill="url(#contraluz)"/></g></g>
  <!-- cuello de la gabardina levantado y solapas -->
  <path d="M212 314 L190 376 L240 350 Z M300 314 L322 376 L272 350 Z" fill="#111112"/>
  <path d="M208 356 L246 468 L256 390 Z M304 356 L266 468 L256 390 Z" fill="#161617"/>
  <path d="M248 352 L256 390 L264 352 Z" fill="#2c2b28"/>
  <!-- fedora: copa con pellizco, cinta y ala -->
  <path d="M172 202 L183 146 C186 131 198 126 213 126 C231 126 244 135 256 135 C268 135 281 126 299 126 C314 126 326 131 329 146 L340 202 Z" fill="#0b0b0c"/>
  <path d="M232 132 C246 150 266 150 280 132" fill="none" stroke="#000" stroke-width="3"/>
  <path d="M174 186 C220 181 292 181 338 186 L340 200 C292 195 220 195 172 200 Z" fill="#1c1c1d"/>
  <path d="M118 208 C150 192 210 188 256 188 C302 188 362 192 394 208 C382 222 332 226 256 224 C180 226 130 222 118 208 Z" fill="#0b0b0c"/>
  <path d="M300 190 C340 193 372 199 394 208" fill="none" stroke="#cdb67a" stroke-opacity="0.45" stroke-width="2.5"/>
  <path d="M299 126 C314 126 326 131 329 146 L338 188" fill="none" stroke="#cdb67a" stroke-opacity="0.32" stroke-width="2.5"/>
  <!-- contraluz en mandíbula y oreja -->
  <path d="M341 236 C351 242 350 266 341 279 M332 283 C326 298 312 312 290 320" fill="none" stroke="#d9c48a" stroke-opacity="0.45" stroke-width="2.5" stroke-linecap="round"/>
  <!-- cigarrillo en la comisura y humo -->
  <path d="M272 294 L314 287" stroke="#e9e1cc" stroke-width="5" stroke-linecap="round"/>
  <circle cx="316" cy="286.6" r="3.8" fill="#d2452c"/>
  <path d="M320 280 C336 258 312 242 330 220 C346 200 324 182 338 162 C348 148 342 132 350 120" fill="none" stroke="#e9e1cc" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/>
  <rect width="512" height="512" fill="url(#vineta)"/>
</svg>'''

pnj = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    {VINETA}
    <linearGradient id="farola" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f3b34"/><stop offset="0.6" stop-color="#1b1b1a"/><stop offset="1" stop-color="#0b0b0b"/></linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0" r="0.7"><stop offset="0" stop-color="#e3c983" stop-opacity="0.45"/><stop offset="1" stop-color="#e3c983" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="512" height="512" fill="url(#farola)"/>
  <rect width="512" height="512" fill="url(#halo)"/>
  <g stroke="#000" stroke-opacity="0.25" stroke-width="2" fill="none">
    <path d="M0 80H512M0 140H512M0 200H512M0 260H512M0 320H512"/>
    <path d="M60 80V140M180 80V140M300 80V140M420 80V140M120 140V200M240 140V200M360 140V200M480 140V200M60 200V260M420 200V260M120 260V320M400 260V320"/>
  </g>
  <clipPath id="bajoGorra"><rect y="200" width="512" height="312"/></clipPath>
  <g fill="#070707"><path d="{TORSO}"/><path d="{CUELLO}"/><path d="{CABEZA}" clip-path="url(#bajoGorra)"/></g>
  <!-- gorra plana con visera -->
  <path d="M168 216 C162 190 170 164 204 154 C236 146 290 146 324 156 C352 166 360 190 356 206 C358 212 356 216 352 218 C320 223 240 223 168 216 Z" fill="#0c0c0c"/>
  <path d="M168 212 C210 224 304 226 354 215 C348 229 302 240 256 240 C206 240 176 230 168 212 Z" fill="#050505"/>
  <path d="M172 214 C214 226 302 227 352 216" fill="none" stroke="#e3c983" stroke-opacity="0.5" stroke-width="2.5"/>
  <path d="M204 155 C236 147 290 147 324 157 C344 164 354 180 356 198" fill="none" stroke="#e3c983" stroke-opacity="0.3" stroke-width="2.5"/>
  <path d="M256 150 L256 214" stroke="#000" stroke-opacity="0.6" stroke-width="2"/>
  <!-- ojos en la sombra de la visera -->
  <path d="M220 258 L240 256 M272 256 L292 258" stroke="#c9b27a" stroke-opacity="0.55" stroke-width="3" stroke-linecap="round"/>
  <!-- luz cenital en hombros y cuello de la chaqueta -->
  <path d="M84 404 C104 386 134 372 166 362 M428 404 C408 386 378 372 346 362" fill="none" stroke="#e3c983" stroke-opacity="0.25" stroke-width="4"/>
  <path d="M212 330 L238 430 L256 360 Z M300 330 L274 430 L256 360 Z" fill="#131313"/>
  <rect width="512" height="512" fill="url(#vineta)"/>
</svg>'''
open("retrato-investigador.svg","w").write(investigador)
open("retrato-pnj.svg","w").write(pnj)
