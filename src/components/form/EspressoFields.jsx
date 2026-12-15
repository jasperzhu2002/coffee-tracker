import Window from '../ui/Window';
import NumberBox from '../ui/NumberBox';
import { DRAG, dragProps } from '../../constants/brewTypes';

export default function EspressoFields({ values, onChange }) {
  const set = (name) => (value) => onChange(name, value);

  return (
    <Window title="Extraction" className="window--grow extraction-window">
      <div className="stack-sm">
        <NumberBox
          label="Pre-infusion"
          size="md"
          unit="s"
          {...dragProps(DRAG.preinfusionSeconds)}
          duration
          value={values.preinfusionSeconds}
          onChange={set('preinfusionSeconds')}
        />
        <NumberBox
          label="Yield"
          size="md"
          unit="g"
          {...dragProps(DRAG.yieldGrams)}
          value={values.yieldGrams}
          onChange={set('yieldGrams')}
        />
        <NumberBox
          label="Temperature"
          size="md"
          unit="°C"
          {...dragProps(DRAG.waterTempC)}
          value={values.waterTempC}
          onChange={set('waterTempC')}
        />
        <NumberBox
          label="Time"
          size="md"
          unit="s"
          {...dragProps(DRAG.shotTimeSeconds)}
          duration
          value={values.shotTimeSeconds}
          onChange={set('shotTimeSeconds')}
        />
      </div>
    </Window>
  );
}
