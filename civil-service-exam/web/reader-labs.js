// Models use the word size and byte order stated in the controls.
export function readerLab(id) {
  let title, controls;
  if (id==='binary') {
    title='직접 더해 보기 · 부호 있는 두 정수';
    controls='<label>비트 수 <select name="width"><option>4</option><option>8</option></select></label>'+
      '<label>첫째 수 <input type="number" name="a" value="5" step="1"></label><label>둘째 수 <input type="number" name="b" value="-3" step="1"></label>';
  } else if (id==='memory' || id==='pl-pointer') {
    title='같은 네 바이트를 정수로 읽기';
    controls='<label>가장 낮은 주소의 바이트 (16진수) <select name="first"><option>01</option><option>10</option><option>FF</option></select></label>'+
      '<label>읽는 순서 <select name="order"><option value="little">리틀 엔디안</option><option value="big">빅 엔디안</option></select></label>';
  } else if (id==='sec-keys') {
    title='두 사람이 같은 비밀을 구하는 과정 · Diffie–Hellman';
    const exponents=[2,3,4,5,6].map(n=>'<option value="'+n+'">'+n+'</option>').join('');
    controls='<label>지민의 비밀 지수 a <select name="exponentA">'+exponents+'</select></label>'+
      '<label>민수의 비밀 지수 b <select name="exponentB">'+exponents.replace('value="3"','value="3" selected')+'</select></label>';
  } else if (id==='annual-loss') {
    title='사고 한 번의 손실에서 1년 예상 손실까지';
    controls='<label>자산 가치(만원) <input type="number" min="0" value="2000" name="asset"></label>'+
      '<label>사고 한 번의 손실률(%) <input type="number" min="0" max="100" value="20" name="loss"></label>'+
      '<label>평균 발생 간격(년) <input type="number" min="1" value="4" name="years"></label>';
  } else {
    return '';
  }
  return '<fieldset class="reader-lab"><legend>'+title+'</legend><div class="lab-controls">'+controls+'</div><div class="lab-result" aria-live="polite"></div></fieldset>';
}

export function updateReaderLab() {
  const lab=document.querySelector('#book-lesson .reader-lab');
  if (!lab) return;
  const field=name=>lab.querySelector('[name="'+name+'"]');
  const result=lab.querySelector('.lab-result');
  const row=(name,values,kind='')=>'<tr><th scope="row">'+name+'</th>'+values.map((v,i)=>'<td class="'+(i===0?kind:'')+'">'+v+'</td>').join('')+'</tr>';
  if (field('width')) {
    const width=Number(field('width').value), modulus=2**width, sign=modulus/2;
    const inputs=[field('a'),field('b')];
    const [a,b]=inputs.map(input=>input.valueAsNumber);
    for (const input of inputs) {input.min=-sign;input.max=sign-1;}
    if (![a,b].every(n=>Number.isInteger(n) && n>=-sign && n<sign)) {
      result.textContent='각 칸에 '+(-sign)+'부터 '+(sign-1)+'까지 정수를 넣어 보세요.';return;
    }
    const encode=n=>(n+modulus)%modulus;
    const bits=n=>Array.from(n.toString(2).padStart(width,'0'));
    const sum=encode(a)+encode(b), low=sum%modulus;
    const signed=low>=sign?low-modulus:low;
    let carry=0;
    const carries=Array(width);
    for(let pos=0;pos<width;pos++){
      carries[width-1-pos]=carry;
      carry=Math.floor((((encode(a)>>pos)&1)+((encode(b)>>pos)&1)+carry)/2);
    }
    result.innerHTML='<div class="book-table-scroll"><table><caption>한 칸은 1비트 · 왼쪽 끝은 부호 비트</caption><tbody>'+
      row('첫째 수',bits(encode(a)),'sign-bit')+row('둘째 수',bits(encode(b)),'sign-bit')+row('들어온 올림',carries)+row('저장 결과',bits(low),'sign-bit')+
      '</tbody></table></div><p>부호 없이 비트를 더하면 '+encode(a)+' + '+encode(b)+' = '+sum+'입니다. '+width+'칸 밖으로 나간 올림(Carry)은 '+carry+'입니다.</p>'+
      '<p>부호를 붙여 계산한 실제 합은 '+(a+b)+'이고 저장된 비트의 부호 있는 값은 '+signed+'입니다. 부호 있는 범위를 '+(signed!==a+b?'벗어나 Overflow가 발생합니다.':'벗어나지 않아 Overflow는 0입니다.')+'</p>';
  } else if (field('order')) {
    const bytes=[field('first').value,'02','03','04'];
    const digits=(field('order').value==='little'?[...bytes].reverse():bytes).join('');
    result.innerHTML='<div class="book-table-scroll"><table><caption>주소가 1 늘 때마다 1바이트 · 32비트 부호 없는 정수</caption><tbody>'+
      row('주소',['0x1000','0x1001','0x1002','0x1003'])+row('저장된 값',bytes)+'</tbody></table></div><p>가장 큰 자릿값을 가진 바이트부터 쓰면 0x'+digits+'입니다. 10진수로는 '+Number.parseInt(digits,16).toLocaleString('ko-KR')+'입니다. 읽는 순서를 바꾸어도 위 주소에 저장된 바이트는 그대로입니다.</p>';
  } else if (field('exponentA')) {
    const a=Number(field('exponentA').value), b=Number(field('exponentB').value);
    const A=5**a%23, B=5**b%23;
    result.innerHTML='<p>두 사람 모두 밑 5와 소수 23을 알고 시작합니다. 작은 수를 써서 나머지를 손으로 확인하는 예입니다.</p>'+
      '<ol><li>지민 → 민수 · 5<sup>'+a+'</sup> = '+5**a+'을 23으로 나눈 나머지 '+A+'를 보냅니다.</li>'+
      '<li>민수 → 지민 · 5<sup>'+b+'</sup> = '+5**b+'을 23으로 나눈 나머지 '+B+'를 보냅니다.</li>'+
      '<li>지민 · 받은 '+B+'에 자신의 지수를 적용합니다. '+B+'<sup>'+a+'</sup> = '+B**a+'이고 23으로 나눈 나머지는 '+B**a%23+'입니다.</li>'+
      '<li>민수 · 받은 '+A+'에 자신의 지수를 적용합니다. '+A+'<sup>'+b+'</sup> = '+A**b+'이고 23으로 나눈 나머지는 '+A**b%23+'입니다.</li></ol>'+
      '<p>둘 다 5<sup>'+a+'×'+b+'</sup>을 23으로 나눈 값에 도달합니다. 상대의 신원을 확인하려면 별도 인증이 필요합니다.</p>';
  } else if (field('asset')) {
    const [asset,loss,years]=['asset','loss','years'].map(k=>field(k).valueAsNumber);
    if (![asset,loss,years].every(Number.isFinite)||asset<0||loss<0||loss>100||years<=0) {
      result.textContent='자산은 0 이상, 손실률은 0~100%, 평균 발생 간격은 0보다 큰 값으로 입력하세요.';return;
    }
    const display=n=>n.toLocaleString('ko-KR',{maximumSignificantDigits:7});
    const single=asset*loss/100;
    result.innerHTML='<ol><li>한 번의 예상 손실(SLE) · '+display(asset)+'만원 × '+display(loss)+'% = '+display(single)+'만원/회</li>'+
      '<li>연간 예상 빈도(ARO) · 1회 ÷ '+display(years)+'년 ≈ '+display(1/years)+'회/년</li>'+
      '<li>연간 예상 손실(ALE) · SLE × ARO ≈ '+display(single/years)+'만원/년</li></ol>'+
      '<p>어느 해에 꼭 이만큼 손해를 본다는 뜻은 아닙니다. 여러 해를 두고 예상한 평균 손실입니다.</p>';
  }
}
